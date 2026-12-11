/**
 * Önbellekteki reklamsızlık hakkı **şu an** geçerli mi — saf karar.
 *
 * `frequency.ts` ile aynı gerekçeyle ayrı dosyada: hiçbir şey içe aktarmıyor,
 * böylece düz Node ile test edilebiliyor (`scripts/tests/entitlement-validity.test.mjs`).
 * Mobil projede test koşucusu yok; saf modüller kaynak okunup TypeScript ek
 * bilgileri sıyrılarak sürülüyor.
 *
 * Neden test ediliyor: buradaki iki satır paranın karşılığını belirliyor.
 * Gevşek bir kural, ağı kapatan kullanıcıya süresiz bedava kullanım verir;
 * sıkı bir kural, uçaktaki aboneye reklam gösterir. İkisi de üretimde
 * sessizce olur.
 */

/**
 * Ağa hiç ulaşılamadığında hakkın geçerli sayılacağı en uzun süre.
 *
 * Gerekçe (`modules_doc/reklam-kaldirma.md` §4.1): çevrimdışı kullanıcıyı
 * anında cezalandırmamak, ama çevrimdışı kalarak süresiz bedava kullanımı da
 * mümkün kılmamak. **Süresiz** elle verilmiş hakta da uygulanıyor: istisna
 * tanımak, uçağa binmek yerine ağı kapatmayı yeterli kılardı.
 */
export const OFFLINE_GRACE_MS = 3 * 24 * 60 * 60 * 1000;

export type CachedEntitlementFacts = {
  /** Sunucunun son söylediği: reklam kalkmış mı. */
  adsRemoved: boolean;
  /** Hakkın bitişi (ISO 8601); `null` = süresiz. */
  expiresAt: string | null;
  /** Sunucuya en son başarıyla ulaşılan an (ISO 8601); `null` = hiç. */
  fetchedAt: string | null;
  now: number;
};

export function entitlementStillValid(f: CachedEntitlementFacts): boolean {
  if (!f.adsRemoved) return false;

  // Sunucuya hiç ulaşılmadıysa elde doğrulanmış bir hak yok.
  if (f.fetchedAt === null) return false;

  /*
   * Hakkın kendi bitiş tarihi geçmişse önbellek ne derse desin hak yok.
   * Bu kontrol `fetchedAt` kontrolünden ÖNCE gelmiyor, çünkü ikisi farklı
   * soruları cevaplıyor: bu "hak bitti mi", öteki "bildiğimiz şey hâlâ
   * güvenilir mi".
   */
  if (f.expiresAt !== null) {
    const expires = Date.parse(f.expiresAt);
    // Çözümlenemeyen tarih güvenli tarafa atılır: "bitiş tarihi var ama
    // okuyamıyoruz" hâlinde hak vermek, bozuk bir önbellekle süresiz
    // kullanım demek olurdu.
    if (!Number.isFinite(expires)) return false;
    if (expires <= f.now) return false;
  }

  const fetched = Date.parse(f.fetchedAt);
  if (!Number.isFinite(fetched)) return false;
  /*
   * Gelecekteki bir `fetchedAt` de reddediliyor: cihaz saati ileri alınmış
   * olabilir ve `now - fetched` negatif çıkıp toleransı sonsuza çevirirdi.
   * Saati ileri alarak süresiz hak kazanmak mümkün olmamalı.
   */
  if (fetched > f.now) return false;
  if (f.now - fetched > OFFLINE_GRACE_MS) return false;

  return true;
}
