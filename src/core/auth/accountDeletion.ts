import * as Notifications from 'expo-notifications';

import { apiRequest } from '../api/client';
import { endpoints } from '../api/endpoints';
import { removeAppCalendar } from '../calendar/deviceCalendar';
import { useConsentStore } from '../consents/useConsentStore';
import { getDb } from '../db';
import { useInboxStore } from '../notifications/useInboxStore';
import { NO_ENTITLEMENT } from '../purchases/types';
import { useEntitlementStore } from '../purchases/useEntitlementStore';
import { useBabyStore } from '../stores/useBabyStore';
import { useAuthStore } from './useAuthStore';

/**
 * Hesap silme (Google Play: uygulama içi hesap ve veri silme).
 *
 * Sunucu tarafı: `DELETE /api/v1/auth/me` — kullanıcının sahibi olduğu tüm
 * bebekler, aileyle paylaşılmış olsalar bile kayıtlarıyla silinir (yönetim
 * devri yok); başkalarının bebeklerine eklediği kayıtlar da silinir,
 * kullanıcı satırı anonimleştirilir ve tüm oturumlar düşer.
 *
 * Bu dosya `useAuthStore`un DIŞINDA: silme sonrası temizlik bebek, bildirim,
 * onay ve hak depolarına dokunuyor; bunlardan biri (`useEntitlementStore`)
 * zaten `useAuthStore`u içe aktardığı için içeride olsaydı döngüsel içe
 * aktarma oluşurdu.
 *
 * Reklam tetiği YOK: bu akış hiçbir koşulda reklam göstermez.
 */

export type DeleteAccountResult = {
  deleted: true;
  babies: { deleted: number; transferred: number; left: number };
};

/**
 * Şifreyle yeniden doğrulayıp hesabı siler; başarılıysa cihazı temizler ve
 * giriş ekranına "Hesabın silindi." bildirimiyle döner.
 *
 * Hata fırlatırsa (yanlış şifre → `ApiError` 422, `fields.password`) hiçbir
 * yerel veri silinmemiştir; çağıran hatayı gösterir.
 */
export async function deleteMyAccount(password: string): Promise<DeleteAccountResult> {
  const result = await apiRequest<DeleteAccountResult>(endpoints.auth.deleteAccount, {
    method: 'DELETE',
    body: { password },
  });

  await wipeDevice();
  /*
   * Çıkış yolunun kendisi (`logout`) kullanılmıyor: o önce sunucuya
   * `POST /auth/logout` atıyor, silinmiş hesabın token'ı 401 alır, istemci
   * yenilemeyi dener, o da düşer ve kullanıcı "Oturumun sona erdi" görürdü.
   * Sunucu oturumları zaten sildi; yalnızca yerel kısım gerekiyor.
   */
  await useAuthStore.getState().signOutLocally({ text: 'Hesabın silindi.', tone: 'info' });
  return result;
}

/**
 * Silinen hesaba ait cihaz izleri. Her adım bağımsız ve sessiz: biri
 * başarısız olsa da (izin yok, takvim listelenemiyor) çıkış tamamlanmalı —
 * hesap sunucuda zaten silindi.
 */
async function wipeDevice(): Promise<void> {
  const userId = useAuthStore.getState().user?.id ?? null;

  /*
   * Bütün planlı bildirimler: hatırlatıcı/görev/takip planı yalnızca bu
   * kullanıcının bebeklerinden üretiliyordu. `scheduler.cancelScheduled`in
   * tür süzgeci burada gereksiz — cihazda bu hesaptan kalan hiçbir şey
   * çalmamalı. Bildirim çekmecesindeki gösterilmiş olanlar da kalkar.
   */
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
  await Notifications.dismissAllNotificationsAsync().catch(() => undefined);

  // Uygulamanın kendi takvimi (görev/hatırlatıcı etkinlikleri). İzin yoksa dokunmaz.
  await removeAppCalendar().catch(() => 0);

  // Kullanıcıya bağlı önbellek satırı; sistem geneli ayarlar (logo, reklam) kalır.
  if (userId !== null) {
    try {
      const db = await getDb();
      await db.runAsync('DELETE FROM remote_config_cache WHERE key = ?', [`entitlement:${userId}`]);
    } catch {
      // Önbellek anahtarı kullanıcıya bağlı; kalsa bile başka hesaba hak vermez.
    }
  }

  // Bellekteki depolar: bir sonraki hesap boş başlasın.
  useBabyStore.setState({ babies: [], selectedId: null, hydrated: false });
  useInboxStore.getState().clear();
  useConsentStore.getState().reset();
  useEntitlementStore.setState({ entitlement: NO_ENTITLEMENT, loadedFor: null, fetchedAt: null });
}
