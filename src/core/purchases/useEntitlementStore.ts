import { create } from 'zustand';

import { api } from '../api/client';
import { endpoints } from '../api/endpoints';
import { getDb } from '../db';
import { useAuthStore } from '../auth/useAuthStore';
import {
  NO_ENTITLEMENT, NO_PRODUCT, normalizeEntitlement, normalizeProduct,
  type Entitlement, type SubscriptionProduct,
} from './types';
// Kararın kendisi saf bir modülde: hiçbir şey içe aktarmadığı için düz Node
// ile test edilebiliyor (`frequency.ts` ile aynı gerekçe).
import { entitlementStillValid } from './validity';

/**
 * Reklamsızlık hakkı — **kullanıcıya** ait.
 *
 * Tasarım: `modules_doc/reklam-kaldirma.md` §4.1.
 *
 * `useAdSettingsStore` desenini izler: önce SQLite önbelleğinden çiz, sonra
 * ağdan tazele. İki önemli fark var:
 *
 *  1. **Önbellek anahtarı kullanıcıya bağlı** (`entitlement:<user_id>`).
 *     Tek anahtar kullanılsaydı aynı cihazda hesap değiştiren ikinci kullanıcı
 *     birincinin hakkını devralırdı.
 *  2. **Önbelleğin bir son kullanma tarihi var.** Ayar önbelleği bayatladığında
 *     en kötü sonuç yanlış frekans sınırı; burada bayat önbellek, süresi
 *     bitmiş aboneliğin sonsuza kadar geçerli sayılması olurdu.
 *
 * Karar **her zaman sunucudan** gelir. İstemci tarafındaki
 * `getActiveSubscriptions()` yalnızca yardımcı bilgi: Android'de bitiş
 * tarihi dönmüyor ve kütüphanenin kendi uyarısı açık — *"Client-side checks
 * can be bypassed. Always validate with your server."*
 */

const PRODUCT_CACHE_KEY = 'subscription_product';
const entitlementCacheKey = (userId: number): string => `entitlement:${userId}`;

type CachedEntitlement = {
  entitlement: Entitlement;
  /** Sunucuya en son başarıyla ulaşılan an (ISO 8601). */
  fetched_at: string;
};

type EntitlementStore = {
  entitlement: Entitlement;
  product: SubscriptionProduct;
  /** Önbellek okundu mu — ağ beklemeden karar verilebilsin diye. */
  hydrated: boolean;
  /** Önbellekteki hak hangi hesap için okundu. */
  loadedFor: number | null;
  /** Sunucuya en son başarıyla ulaşılan an; `null` = hiç ulaşılmadı. */
  fetchedAt: string | null;

  /** Önbellekten okur (ürün + oturum açıksa hak). */
  hydrate: () => Promise<void>;
  /** `GET /purchases/product` — kimlik doğrulaması gerektirmez. */
  refreshProduct: () => Promise<void>;
  /** `GET /entitlements/me` — oturum ister. */
  refresh: () => Promise<void>;
  /**
   * **Reklamlar kapalı mı.** Uygulamadaki tek soru bu.
   *
   * Çevrimdışı toleransı burada uygulanıyor, `entitlement` alanında değil:
   * alanın kendisi sunucunun son söylediği şeyi tutuyor (ekranda "aboneliğin
   * 12 Aralık'a kadar geçerli" yazmak için gerekli), bu fonksiyon ise o
   * bilginin **hâlâ güvenilir olup olmadığına** karar veriyor.
   */
  adsRemoved: () => boolean;
};

export const useEntitlementStore = create<EntitlementStore>((set, get) => ({
  entitlement: NO_ENTITLEMENT,
  product: NO_PRODUCT,
  hydrated: false,
  loadedFor: null,
  fetchedAt: null,

  hydrate: async () => {
    const db = await getDb();
    const userId = useAuthStore.getState().user?.id ?? null;

    const readCache = async (key: string): Promise<unknown | null> => {
      const row = await db.getFirstAsync<{ payload: string }>(
        'SELECT payload FROM remote_config_cache WHERE key = ?',
        [key],
      );
      if (!row) return null;
      try {
        return JSON.parse(row.payload);
      } catch {
        // Bozuk önbellek sessizce yok sayılır; tazeleme yerine koyacak.
        return null;
      }
    };

    const productRaw = await readCache(PRODUCT_CACHE_KEY);
    const product = productRaw === null ? NO_PRODUCT : normalizeProduct(productRaw);

    if (userId === null) {
      set({ product, entitlement: NO_ENTITLEMENT, hydrated: true, loadedFor: null, fetchedAt: null });
      return;
    }

    const raw = await readCache(entitlementCacheKey(userId)) as CachedEntitlement | null;
    const cached: CachedEntitlement | null = raw && typeof raw === 'object' && 'entitlement' in raw
      ? { entitlement: normalizeEntitlement(raw.entitlement), fetched_at: String(raw.fetched_at ?? '') }
      : null;

    set({
      product,
      /*
       * Önbellekteki hak OLDUĞU GİBİ yazılıyor, geçerlilik süzgecinden
       * geçirilmeden. Süzgeç `adsRemoved()` içinde: ekranın "aboneliğin
       * 12 Aralık'ta bitti" diyebilmesi için biten hakkın da görünmesi
       * gerekiyor. Süzülmüş bir alan, bitmiş aboneliği hiç olmamış gibi
       * gösterirdi.
       */
      entitlement: cached?.entitlement ?? NO_ENTITLEMENT,
      fetchedAt: cached?.fetched_at ?? null,
      hydrated: true,
      loadedFor: userId,
    });
  },

  refreshProduct: async () => {
    const data = await api.get<unknown>(endpoints.purchases.product, { auth: false });
    const product = normalizeProduct(data);

    const db = await getDb();
    await db.runAsync(
      `INSERT INTO remote_config_cache (key, payload, fetched_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, fetched_at = excluded.fetched_at`,
      [PRODUCT_CACHE_KEY, JSON.stringify(product), new Date().toISOString()],
    );

    set({ product });
  },

  refresh: async () => {
    const userId = useAuthStore.getState().user?.id ?? null;
    if (userId === null) return;

    const data = await api.get<unknown>(endpoints.entitlements.me);
    const entitlement = normalizeEntitlement(data);
    const fetchedAt = new Date().toISOString();

    const db = await getDb();
    const payload: CachedEntitlement = { entitlement, fetched_at: fetchedAt };
    await db.runAsync(
      `INSERT INTO remote_config_cache (key, payload, fetched_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, fetched_at = excluded.fetched_at`,
      [entitlementCacheKey(userId), JSON.stringify(payload), fetchedAt],
    );

    set({ entitlement, fetchedAt, loadedFor: userId, hydrated: true });
  },

  adsRemoved: () => {
    const { entitlement, fetchedAt, loadedFor } = get();
    const userId = useAuthStore.getState().user?.id ?? null;

    // Hak hesaba ait: bellekteki değer başka bir hesap için okunmuşsa
    // kullanılmaz. Hesap değişimi ile tazeleme arasındaki kısa pencerede
    // birincinin hakkını ikincisine vermemek için.
    if (userId === null || loadedFor !== userId) return false;

    return entitlementStillValid({
      adsRemoved: entitlement.ads_removed,
      expiresAt: entitlement.expires_at,
      fetchedAt,
      now: Date.now(),
    });
  },
}));
