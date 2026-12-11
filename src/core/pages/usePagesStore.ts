import { create } from 'zustand';

import { api } from '../api/client';
import { endpoints } from '../api/endpoints';
import { getDb } from '../db';

/**
 * Uygulamada gösterilecek yasal sayfalar — gizlilik politikası, KVKK
 * aydınlatma metni, kullanım şartları (sunucu: `migrations/021`, `028`).
 *
 * Google Play, gizlilik politikasına uygulamanın **içinden** ulaşılabilmesini
 * bekliyor. Metinler panelden yazılır (`/admin/pages`), hangilerinin burada
 * görüneceği "Uygulamada göster" kutusuyla seçilir; modüller, logolar ve
 * reklam ayarlarıyla aynı desen (AGENTS.md). Böylece yeni bir hukuki metin
 * eklemek uygulamayı yeniden derlemeyi gerektirmiyor.
 *
 * Gövde taşınmıyor, yalnızca başlık ve adres: sayfa cihazın tarayıcısında
 * açılıyor. Gövdeyi uygulama içinde çizmek, sunucudaki sınırlı Markdown
 * işleyicisini istemcide ikinci kez yazmak demekti.
 *
 * `remote_config_cache` içinde önbelleklenir — reklam ayarlarıyla aynı
 * tablo; her alan için ayrı bir SQLite migration'ı açmamak için. Hesaba
 * değil SİSTEME ait olduğundan çıkışta silinmez.
 */

export type AppPage = {
  slug: string;
  title: string;
  /** Tam adres; sunucu `PUBLIC_BASE_URL` ile üretir. */
  url: string;
};

type PagesResponse = { items: AppPage[] };

type PagesStore = {
  items: AppPage[];
  hydrated: boolean;

  /** Önbellekten okur; ağ beklemeden kart çizilebilsin diye. */
  hydrate: () => Promise<void>;
  /** `GET /pages` ile tazeler. Kimlik doğrulaması gerektirmez. */
  refresh: () => Promise<void>;
};

const CACHE_KEY = 'pages';

/** Sunucudan geleni temizler: eksik alanlı satır kartı bozmasın. */
function normalize(value: unknown): AppPage[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw) => {
    if (typeof raw !== 'object' || raw === null) return [];
    const { slug, title, url } = raw as Record<string, unknown>;
    if (typeof slug !== 'string' || typeof title !== 'string' || typeof url !== 'string') {
      return [];
    }
    if (slug === '' || title === '' || url === '') return [];
    return [{ slug, title, url }];
  });
}

export const usePagesStore = create<PagesStore>((set) => ({
  items: [],
  hydrated: false,

  hydrate: async () => {
    const db = await getDb();
    const row = await db.getFirstAsync<{ payload: string }>(
      'SELECT payload FROM remote_config_cache WHERE key = ?',
      [CACHE_KEY],
    );
    if (!row) {
      set({ hydrated: true });
      return;
    }
    try {
      set({ items: normalize(JSON.parse(row.payload)), hydrated: true });
    } catch {
      // Bozuk önbellek sessizce yok sayılır; tazeleme yerine koyacak.
      set({ hydrated: true });
    }
  },

  refresh: async () => {
    // Giriş yapılmamışken de çağrılabilir; uç kimlik doğrulaması istemiyor.
    const data = await api.get<PagesResponse>(endpoints.pages, { auth: false });
    const items = normalize(data.items);

    const db = await getDb();
    await db.runAsync(
      `INSERT INTO remote_config_cache (key, payload, fetched_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, fetched_at = excluded.fetched_at`,
      [CACHE_KEY, JSON.stringify(items), new Date().toISOString()],
    );

    set({ items, hydrated: true });
  },
}));
