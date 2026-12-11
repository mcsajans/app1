/**
 * `src/core/purchases/validity.ts` doğrulaması.
 *
 *     node scripts/tests/entitlement-validity.test.mjs
 *
 * Mobil projede test koşucusu yok (bkz. modules_doc/NOTLAR-ve-EKSIKLER.md §4),
 * bu yüzden saf modüller düz Node ile sürülüyor — `ad-frequency.test.mjs` ile
 * aynı yöntem: kaynak okunup TypeScript ek bilgileri sıyrılıyor.
 * `validity.ts` hiçbir şey içe aktarmadığı için bu yeterli.
 *
 * Neden test ediliyor: bu iki satır paranın karşılığını belirliyor. Gevşek
 * bir kural, ağını kapatan kullanıcıya süresiz bedava kullanım verir; sıkı
 * bir kural, uçaktaki aboneye reklam gösterir. İkisi de üretimde sessizce
 * olur ve kullanıcı şikâyet edene kadar görünmez.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const target = path.join(here, '..', '..', 'src', 'core', 'purchases', 'validity.ts');

const src = readFileSync(target, 'utf8')
  .replace(/export type CachedEntitlementFacts = \{[\s\S]*?\n\};\n/, '')
  .replace('export const OFFLINE_GRACE_MS', 'const OFFLINE_GRACE_MS')
  .replace(
    'export function entitlementStillValid(f: CachedEntitlementFacts): boolean {',
    'function entitlementStillValid(f) {',
  );

const { entitlementStillValid, OFFLINE_GRACE_MS } = new Function(
  `${src}\nreturn { entitlementStillValid, OFFLINE_GRACE_MS };`,
)();

let pass = 0;
let fail = 0;
const eq = (name, got, want) => {
  if (got === want) {
    pass += 1;
    console.log(`  ok   ${name}`);
  } else {
    fail += 1;
    console.log(`  FAIL ${name}: ${got} !== ${want}`);
  }
};

const NOW = Date.parse('2026-11-26T12:00:00.000Z');
const iso = (ms) => new Date(ms).toISOString();

const SAAT = 3600_000;
const GUN = 24 * SAAT;

/* ───────────────────────────── temel durumlar ───────────────────────────── */

eq(
  'hak yoksa geçerli değil',
  entitlementStillValid({
    adsRemoved: false, expiresAt: null, fetchedAt: iso(NOW), now: NOW,
  }),
  false,
);

eq(
  'süresiz hak, taze bilgi → geçerli',
  entitlementStillValid({
    adsRemoved: true, expiresAt: null, fetchedAt: iso(NOW - SAAT), now: NOW,
  }),
  true,
);

eq(
  'sunucuya hiç ulaşılmadıysa geçerli değil',
  entitlementStillValid({
    adsRemoved: true, expiresAt: null, fetchedAt: null, now: NOW,
  }),
  false,
);

/* ──────────────────────────── hakkın bitiş tarihi ───────────────────────── */

eq(
  'gelecekte biten hak geçerli',
  entitlementStillValid({
    adsRemoved: true, expiresAt: iso(NOW + GUN), fetchedAt: iso(NOW), now: NOW,
  }),
  true,
);

eq(
  'geçmişte bitmiş hak geçerli değil',
  entitlementStillValid({
    adsRemoved: true, expiresAt: iso(NOW - SAAT), fetchedAt: iso(NOW), now: NOW,
  }),
  false,
);

eq(
  'tam şu an bitiyorsa geçerli değil',
  entitlementStillValid({
    adsRemoved: true, expiresAt: iso(NOW), fetchedAt: iso(NOW), now: NOW,
  }),
  false,
);

eq(
  'çözümlenemeyen bitiş tarihi güvenli tarafa düşer',
  entitlementStillValid({
    adsRemoved: true, expiresAt: 'bozuk-tarih', fetchedAt: iso(NOW), now: NOW,
  }),
  false,
);

/* ────────────────────────── çevrimdışı toleransı ────────────────────────── */

eq(
  'toleransın hemen içinde (3 gün - 1 saat) → geçerli',
  entitlementStillValid({
    adsRemoved: true,
    expiresAt: null,
    fetchedAt: iso(NOW - (OFFLINE_GRACE_MS - SAAT)),
    now: NOW,
  }),
  true,
);

eq(
  'tolerans tam sınırda → hâlâ geçerli',
  entitlementStillValid({
    adsRemoved: true, expiresAt: null, fetchedAt: iso(NOW - OFFLINE_GRACE_MS), now: NOW,
  }),
  true,
);

eq(
  'tolerans aşıldı (3 gün + 1 saat) → geçerli değil',
  entitlementStillValid({
    adsRemoved: true,
    expiresAt: null,
    fetchedAt: iso(NOW - (OFFLINE_GRACE_MS + SAAT)),
    now: NOW,
  }),
  false,
);

eq(
  'SÜRESİZ hakta da tolerans uygulanır — ağı kapatmak yetmez',
  entitlementStillValid({
    adsRemoved: true, expiresAt: null, fetchedAt: iso(NOW - 30 * GUN), now: NOW,
  }),
  false,
);

eq(
  'çözümlenemeyen fetchedAt güvenli tarafa düşer',
  entitlementStillValid({
    adsRemoved: true, expiresAt: null, fetchedAt: 'bozuk', now: NOW,
  }),
  false,
);

/* ──────────────────────────── saat oynatma denemesi ─────────────────────── */

eq(
  'gelecekteki fetchedAt reddedilir (cihaz saati ileri alınmış)',
  entitlementStillValid({
    adsRemoved: true, expiresAt: null, fetchedAt: iso(NOW + GUN), now: NOW,
  }),
  false,
);

eq(
  'saati GERİ almak bitmiş hakkı diriltmez',
  entitlementStillValid({
    /*
     * Cihaz saati üç gün geriye alındı. Bitiş tarihi artık "gelecekte"
     * görünüyor — tek başına bakılsaydı bitmiş abonelik dirilirdi.
     *
     * Reddedilmesinin sebebi bitiş tarihi DEĞİL, `fetchedAt`: saat geriye
     * alındığında sunucuya son ulaşma anı geleceğe düşüyor ve o kontrol
     * devreye giriyor. Yani ileri-tarih kontrolü, kendisi için yazılmadığı
     * bu açığı da kapatıyor — testin burada durmasının sebebi bu bağın
     * farkında olmayan bir düzenlemenin onu koparabilmesi.
     */
    adsRemoved: true,
    expiresAt: iso(NOW - GUN),
    fetchedAt: iso(NOW - 2 * GUN),
    now: NOW - 3 * GUN,
  }),
  false,
);

console.log(`\n${pass} geçti, ${fail} kaldı`);
process.exit(fail === 0 ? 0 : 1);
