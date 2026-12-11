import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Kaldırılan modüllerin cihazda bıraktığı izlerin temizliği
 * (modules_doc/yayinhatasi.md §6.2, "Cihazda kalan izler").
 *
 * 1.0.1 ile bazı modüller uygulamadan tamamen çıktı. Kodu silmek
 * cihazdaki kalıntıları silmiyor:
 *
 *  - Eski sürümün planladığı **yerel bildirimler** işletim sisteminde
 *    bekliyor; uygulama güncellense de zamanı gelince çalarlar.
 *  - Android **bildirim kanalları** uygulama ayarlarında kalıcı olarak
 *    görünür; yalnızca uygulama silinirse kalkar.
 *  - Bildirim gölgesinde hâlâ duran, daha önce gösterilmiş bildirimler.
 *
 * Bildirim kutusunun (zil) satırları sunucuda tutuluyor, yerelde değil;
 * eski türdeki satırlar sunucuda siliniyor ve istemci bilmediği türleri
 * zaten listeden süzüyor (`useInboxStore`).
 *
 * **Her açılışta çalışır ama doğası gereği tek seferliktir:** ilk çalışmada
 * eşleşen her şey silinir, sonraki açılışlarda hiçbir şey eşleşmez ve iş iki
 * ucuz sorguyla biter. Bu yüzden ayrıca bir "yapıldı" işareti tutulmuyor —
 * işaret, eski bir APK'nın yeniden kurulup kalıntıyı tekrar üretmesi
 * durumunu da kaçırırdı.
 *
 * Hiçbir koşulda `throw` etmez: temizlik başarısız olursa açılış sürmeli.
 */

/** Eski sürümlerin `data.kind` değerleri — artık hiçbir kod bu türleri üretmiyor. */
const LEGACY_KINDS = new Set(['vaccine', 'medication']);

/**
 * Eski kanal kimliklerinin önekleri. Bilinen kimlik `vaccines_v2`; `_v2`
 * öncesinde ek almamış hâli de kurulmuş olabilir. İkinci tür ayrı kanal
 * açmadı (hatırlatıcı kanalını kullanıyordu), yine de bir ara sürümde
 * açılmış olma ihtimaline karşı önek eşlemesi yapılıyor.
 */
const LEGACY_CHANNEL_PREFIXES = ['vaccine', 'medication'];

/**
 * Sesi değişen kanalların eski kimlikleri. Android bir kanalın sesini
 * oluşturulduktan sonra değiştirmeye izin vermiyor; yeni sesle yeni kimlik
 * açılıyor ve eskisi ayarlarda boş kalmasın diye siliniyor.
 * `trackers_v1` hatırlatıcı sesini çalıyordu → `trackers_v2` kendi sesiyle.
 */
const LEGACY_CHANNEL_IDS = new Set(['trackers_v1']);

const isLegacyKind = (data: unknown): boolean => {
  if (typeof data !== 'object' || data === null) return false;
  const kind = (data as Record<string, unknown>).kind;
  return typeof kind === 'string' && LEGACY_KINDS.has(kind);
};

async function cancelLegacyScheduled(): Promise<void> {
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  const legacy = pending.filter((p) => isLegacyKind(p.content.data));
  await Promise.all(
    legacy.map((p) => Notifications.cancelScheduledNotificationAsync(p.identifier).catch(() => undefined)),
  );
}

async function dismissLegacyPresented(): Promise<void> {
  const shown = await Notifications.getPresentedNotificationsAsync();
  const legacy = shown.filter((n) => isLegacyKind(n.request.content.data));
  await Promise.all(
    legacy.map((n) => Notifications.dismissNotificationAsync(n.request.identifier).catch(() => undefined)),
  );
}

async function deleteLegacyChannels(): Promise<void> {
  // Kanal kavramı yalnızca Android'de var; iOS'ta çağrı boş dizi döndürüp
  // konsola uyarı yazıyor.
  if (Platform.OS !== 'android') return;
  const channels = await Notifications.getNotificationChannelsAsync();
  const legacy = channels.filter((c) =>
    LEGACY_CHANNEL_IDS.has(c.id)
    || LEGACY_CHANNEL_PREFIXES.some((prefix) => c.id.startsWith(prefix)),
  );
  await Promise.all(
    legacy.map((c) => Notifications.deleteNotificationChannelAsync(c.id).catch(() => undefined)),
  );
}

let started: Promise<void> | null = null;

/**
 * Kalıntı temizliği. Süreç başına bir kez çalışır; ikinci çağrı ilkinin
 * sözünü döndürür. Bildirim izni GEREKMİYOR: planlı bildirimi iptal etmek ve
 * kanal silmek izinsiz de yapılabiliyor, izni kapatmış kullanıcıda da kanal
 * ayarlarda görünmeye devam ederdi.
 */
export function purgeLegacyNotifications(): Promise<void> {
  if (!started) {
    started = (async () => {
      // Üç adım birbirinden bağımsız; biri düşerse diğerleri yine denenir.
      await cancelLegacyScheduled().catch(() => undefined);
      await dismissLegacyPresented().catch(() => undefined);
      await deleteLegacyChannels().catch(() => undefined);
    })();
  }
  return started;
}
