import { useAdSettingsStore } from '../ads/useAdSettingsStore';
import { useBrandingStore } from '../branding/useBrandingStore';
import { useConsentStore } from '../consents/useConsentStore';
import { useInboxStore } from '../notifications/useInboxStore';
import { useNotificationStore } from '../notifications/useNotificationStore';
import { useModuleStore } from '../modules/useModuleStore';
import { useEntitlementStore } from '../purchases/useEntitlementStore';
import { useBabyStore } from '../stores/useBabyStore';

export type RefreshScope = { includePrivate: boolean };

/**
 * Sunucudan tazeleme — aynı anda yalnızca bir tane çalışır.
 *
 * İki sebeple şart:
 *  1. Her görev SQLite'a `withExclusiveTransactionAsync` ile yazıyor; iki
 *     tazeleme çakışırsa ikincisi "database is locked" ile düşer.
 *  2. Açılış efekti ile "ön plana gelme" tetikleyicisi aynı anda ateşleyebilir.
 *
 * Çalışan bir tazeleme varken gelen istek **sıraya alınır** (katılmaz):
 * aksi halde yalnızca logo çeken dar kapsamlı bir tazelemeye katılan geniş
 * kapsamlı istek, özel verisi hiç çekilmeden "bitti" sanırdı. En fazla bir
 * istek sırada bekler ve kapsamlar birleştirilir.
 */
let running: Promise<void> | null = null;
let queued: RefreshScope | null = null;

async function run(scope: RefreshScope): Promise<void> {
  const tasks: { name: string; go: () => Promise<void> }[] = [
    { name: 'branding', go: () => useBrandingStore.getState().refresh() },
    // Reklam ayarları da sistem geneli ve oturumdan bağımsız; logolarla aynı
    // dar kapsamda tazelenir ki panelden yapılan değişiklik uygulamaya
    // en geç bir sonraki ön plana gelişte ulaşsın.
    { name: 'ads', go: () => useAdSettingsStore.getState().refresh() },
    /*
     * Reklamsızlık ÜRÜN tanımı — sistem geneli, oturumdan bağımsız. Sayfanın
     * açık olup olmadığı panelden geliyor; dar kapsamda tazelenmesi, ürün
     * yayından çekildiğinde sayfanın en geç bir sonraki ön plana gelişte
     * kapanmasını sağlıyor.
     */
    { name: 'product', go: () => useEntitlementStore.getState().refreshProduct() },
  ];

  // Oturum gerektiren uçlar yalnızca giriş yapılmışken çağrılır.
  if (scope.includePrivate) {
    tasks.push(
      /*
       * Yasal onaylar. Ön plana her gelişte tazeleniyor çünkü panelde metnin
       * sürümü artırılmış olabilir; o durumda onay penceresi yeniden açılmalı.
       * Ağ yoksa görev hata verir, `checked` false kalır ve pencere AÇILMAZ —
       * bayat bir cevapla kullanıcıyı kendi verisinden kilitlemek yanlış olurdu.
       */
      { name: 'consents', go: () => useConsentStore.getState().refreshMine() },
      { name: 'babies', go: () => useBabyStore.getState().sync() },
      { name: 'modules', go: () => useModuleStore.getState().refresh() },
      // Bildirimler bebekler tazelendikten SONRA planlanır: seçili bebek
      // değişmişse önceki bebeğin hatırlatıcıları planlanmış olurdu.
      // SQLite'a dokunmadığı için sıraya girmesi sakıncasız.
      {
        name: 'reminders',
        go: () => useNotificationStore.getState().sync(useBabyStore.getState().selected()?.id ?? null),
      },
      /*
       * Zil rozeti. Yalnızca SAYI çekilir, liste değil: liste çekmece
       * açılınca yükleniyor ve her tazelemede 50 satır indirmek, ön plana her
       * gelişte gereksiz bir istek olurdu.
       */
      { name: 'inbox', go: () => useInboxStore.getState().refreshBadge() },
      /*
       * Reklamsızlık hakkı. Ön plana her gelişte tazeleniyor çünkü abonelik
       * uygulama KAPALIYKEN yenileniyor, iptal ediliyor ya da ödeme hatasına
       * düşüyor. Ağ yoksa görev hata verir ve önbellekteki hak geçerli kalır
       * (en çok üç gün, bkz. OFFLINE_GRACE_MS).
       */
      { name: 'entitlement', go: () => useEntitlementStore.getState().refresh() },
    );
  }

  // SIRAYLA: tek SQLite bağlantısında eşzamanlı yazma güvenli değil.
  for (const task of tasks) {
    try {
      await task.go();
    } catch (err) {
      // Ağ yoksa önbellekle devam edilir; hata yutulmaz, görünür kalır.
      console.warn(`[bebiqa] ${task.name} tazelenemedi:`, err);
    }
  }
}

export function refreshAll(scope: RefreshScope): Promise<void> {
  if (running) {
    queued = { includePrivate: (queued?.includePrivate ?? false) || scope.includePrivate };
    return running;
  }

  running = run(scope).finally(() => {
    running = null;
    const next = queued;
    queued = null;
    if (next) void refreshAll(next);
  });

  return running;
}
