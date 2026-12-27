/**
 * Reklamsızlık — sunucu sözleşmesi.
 *
 * Tasarım: `modules_doc/reklam-kaldirma.md` §2.2 ve §4.1.
 * Sunucu karşılığı: `C:\wamp64\www\bebektakip\src\lib\entitlements.ts`.
 */

import { Platform } from 'react-native';

/**
 * Reklamsızlık bu platformda satılıyor/anılıyor mu.
 *
 * **iOS'ta kapalı** (`yayina-cikis.md` §13): satış yalnızca Google Play
 * Billing ile kurulu, StoreKit ürünü ve makbuz doğrulaması yok
 * (`reklam-kaldirma.md` §10 adım 13). Panelin `page_enabled` anahtarı
 * platform ayırmadığı için Android'de satış açıldığında iOS'ta da
 * "Reklamları Kaldır" teklifi görünür ve Apple, Uygulama İçi Satın Alma
 * dışındaki satın alma teklifini (Guideline 3.1.1) ve başka platform
 * mağazasına yönlendirmeyi (2.3.10) reddeder. iOS'ta hesap panelindeki
 * satır ve hesap silme penceresindeki Google Play notu bu yüzden çizilmez.
 *
 * Panelden elle reklamsızlık hakkı verilmiş iOS kullanıcısı reklam görmez
 * (bastırma `adsSuppressed()` platformdan bağımsız) — yalnızca satırı yok.
 *
 * StoreKit akışı yazıldığında bu sabit kaldırılır.
 */
export const REMOVE_ADS_AVAILABLE = Platform.OS !== 'ios';

/**
 * Play'de aboneliğin yönetildiği sayfa; uygulama içinden erişim ZORUNLU
 * (reklam-kaldirma.md §6.3). Reklamları Kaldır ekranı ve hesap silme
 * penceresi aynı adresi kullanır.
 */
export const PLAY_SUBSCRIPTIONS_URL = 'https://play.google.com/store/account/subscriptions';

/** `GET /api/v1/entitlements/me` gövdesi. */
export type Entitlement = {
  /** Reklamlar kapalı mı — kararın tamamı bu alanda. */
  ads_removed: boolean;
  /** Hakkı hangi kaynak veriyor; hak yoksa `null`. */
  source: 'subscription' | 'manual' | null;
  /** ISO 8601. `null` + `ads_removed: true` = süresiz. */
  expires_at: string | null;
  /** Abonelik kendini yeniliyor mu — "iptal edildi" uyarısı için. */
  auto_renewing: boolean;
};

/** `GET /api/v1/purchases/product` gövdesi. */
export type SubscriptionProduct = {
  /** Satın alma sayfası gösterilsin mi — panelden gelen ana anahtar. */
  page_enabled: boolean;
  product_id: string;
  base_plan_id: string;
  /** Sayfadaki madde metinleri; panelden yazılır. */
  benefits: string[];
};

/**
 * Hiç bilgi yokken geçerli hâl: **hak yok**.
 *
 * Diğer yön (varsayılan olarak hak var) kabul edilemez: sunucuya hiç
 * ulaşamamış bir kurulumda herkese reklamsızlık dağıtırdı. `AD_CONFIG_FALLBACK`
 * ile aynı mantık, ters yönde — orada "ayarı bilmiyorsak reklam göstermeyiz",
 * burada "hakkı bilmiyorsak hak vermeyiz". İkisi birlikte, bilinmeyen
 * durumda kimsenin zarar görmediği tek bileşim.
 */
export const NO_ENTITLEMENT: Entitlement = {
  ads_removed: false,
  source: null,
  expires_at: null,
  auto_renewing: false,
};

/**
 * Ürün bilgisi okunamadığında: **sayfa kapalı**.
 *
 * Sayfayı açıp mağazada olmayan bir ürünü satmaya çalışmak, kullanıcıya
 * "Aboneliği Başlat"a bastığında Play hatası göstermek demekti.
 */
export const NO_PRODUCT: SubscriptionProduct = {
  page_enabled: false,
  product_id: 'remove_ads',
  base_plan_id: 'monthly',
  benefits: [],
};

export function normalizeEntitlement(raw: unknown): Entitlement {
  const o = (raw ?? {}) as Record<string, unknown>;
  const source = o.source === 'subscription' || o.source === 'manual' ? o.source : null;
  const adsRemoved = o.ads_removed === true;

  return {
    // Kaynağı olmayan bir "hak var" cevabı tutarsızdır; sunucu böyle bir şey
    // göndermez ama yarım dönmüş bir yanıt gönderebilir.
    ads_removed: adsRemoved && source !== null,
    source: adsRemoved ? source : null,
    expires_at: typeof o.expires_at === 'string' && o.expires_at.trim() !== ''
      ? o.expires_at
      : null,
    auto_renewing: o.auto_renewing === true,
  };
}

export function normalizeProduct(raw: unknown): SubscriptionProduct {
  const o = (raw ?? {}) as Record<string, unknown>;
  const str = (v: unknown, fallback: string) =>
    (typeof v === 'string' && v.trim() !== '' ? v.trim() : fallback);

  return {
    page_enabled: o.page_enabled === true,
    product_id: str(o.product_id, NO_PRODUCT.product_id),
    base_plan_id: str(o.base_plan_id, NO_PRODUCT.base_plan_id),
    benefits: Array.isArray(o.benefits)
      ? o.benefits
        .filter((x): x is string => typeof x === 'string' && x.trim() !== '')
        .map((x) => x.trim())
        .slice(0, 6)
      : [],
  };
}
