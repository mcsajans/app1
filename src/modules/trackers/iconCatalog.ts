/**
 * Takip sistemi ikon kataloğu — saf modül (React'siz), düz Node altında test
 * ediliyor (`scripts/tests/tracker-icons.test.mjs`).
 *
 * İkonlar **Material Design Icons** kütüphanesinden gelir (uygulamanın geri
 * kalanıyla aynı set, bkz. `components/Icon.tsx`). Takip sisteminde saklanan
 * değer kütüphanedeki ikonun **kendi adıdır** (`teddy-bear`, `star-outline`…);
 * tam ad listesi `Icon.tsx`'teki `libraryGlyphNames()`'ten gelir, bu dosya
 * yalnızca süzme, arama ve geriye uyumluluk kurallarını tutar.
 *
 * **Sağlık çağrışımlı ikonlar listede yok.** Google Play'in sağlık politikası
 * (modules_doc/yayinhatasi.md) yüzünden uygulama aşı/ilaç/hastane simgesi
 * sunmamalı: kullanıcı adı kendi yazabilir ama arayüz bu simgeleri önermez.
 * Aynı liste sunucuda da var (`src/lib/trackers.ts`) — API'den de girilemez.
 * Bu dosya değişirse oradaki liste de değişmeli.
 */

/**
 * Engellenen ad parçaları. Ad bu parçalardan birini **tire ile ayrılmış bir
 * kelime olarak** ya da kelime başı olarak içeriyorsa ikon gösterilmez
 * (`medical-bag`, `pill-multiple`, `hospital-box-outline`…). Kelime bazlı
 * eşleşme bilinçli: düz alt dize araması `spill`, `pillar` gibi masum
 * adları da yakalardı.
 */
export const BLOCKED_ICON_WORDS: readonly string[] = [
  'needle', 'syringe', 'vaccine', 'pill', 'pills', 'capsule', 'medication', 'medical',
  'medicine', 'hospital', 'stethoscope', 'doctor', 'nurse', 'pharmacy', 'prescription',
  'virus', 'bacteria', 'bandage', 'thermometer', 'pulse', 'heart-pulse', 'blood', 'iv',
  'lungs', 'diabetes', 'ambulance', 'emergency', 'dropper', 'eyedropper', 'allergy',
  'sick', 'test-tube', 'pregnant', 'emoticon-sick', 'skull', 'coffin', 'grave', 'crosshairs',
  'biohazard', 'radioactive', 'hand-heart-pulse', 'mother-nurse', 'tooth-pain', 'clipboard-pulse',
  'heart-plus', 'heart-flash', 'human-male-height', 'scale-bathroom', 'weight-kilogram',
];

/** Kelime listesi bir kez kümeye çevrilir; çok parçalı girdiler ayrıca tutulur. */
const BLOCKED_SINGLE = new Set(BLOCKED_ICON_WORDS.filter((w) => !w.includes('-')));
const BLOCKED_MULTI = BLOCKED_ICON_WORDS.filter((w) => w.includes('-'));

/** Kütüphane adı biçimi: küçük harf, rakam, tek tire. Sunucudaki kuralla aynı. */
export const GLYPH_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const GLYPH_NAME_MAX = 64;

export function isAllowedGlyph(name: string): boolean {
  if (!name || name.length > GLYPH_NAME_MAX || !GLYPH_NAME_PATTERN.test(name)) return false;
  if (name.split('-').some((part) => BLOCKED_SINGLE.has(part))) return false;
  return !BLOCKED_MULTI.some((w) => name === w || name.startsWith(`${w}-`) || name.includes(`-${w}`));
}

/**
 * İlk sürümün sekiz anahtarı (`star`, `flag`…). O sürümle kurulmuş takip
 * sistemleri bu değerleri taşıyor; okurken kütüphane adına çevrilir.
 * Dikkat: `star`, `flag`, `heart`, `home` kütüphanede de geçerli adlar —
 * ama eskiden **çizgi** varyantı kastediliyordu, bu yüzden çeviri önce gelir.
 */
export const LEGACY_TRACKER_ICONS: Readonly<Record<string, string>> = {
  star: 'star-outline',
  flag: 'flag-outline',
  heart: 'heart-outline',
  calendar: 'calendar-month-outline',
  book: 'book-open-page-variant-outline',
  sparkle: 'shimmer',
  smile: 'emoticon-happy-outline',
  home: 'home-heart',
};

export const DEFAULT_TRACKER_GLYPH = 'star-outline';

/**
 * Saklanan ikon değeri → çizilecek kütüphane adı. Eski anahtar çevrilir;
 * bilinmeyen, engellenmiş ya da kütüphanede olmayan ad varsayılana düşer
 * (`known` verilirse varlık da denetlenir).
 */
export function trackerGlyph(
  icon: string | null | undefined,
  known?: (name: string) => boolean,
): string {
  if (!icon) return DEFAULT_TRACKER_GLYPH;
  const name = LEGACY_TRACKER_ICONS[icon] ?? icon;
  if (!isAllowedGlyph(name)) return DEFAULT_TRACKER_GLYPH;
  if (known && !known(name)) return DEFAULT_TRACKER_GLYPH;
  return name;
}

/**
 * Arama kutusu boşken gösterilen başlangıç seçkisi: bebek bakımı ve aile
 * yaşamına uygun, nötr çizgi ikonlar. Hepsi kütüphanede var (test ediliyor).
 */
export const SUGGESTED_GLYPHS: readonly string[] = [
  'star-outline', 'heart-outline', 'flag-outline', 'calendar-month-outline',
  'book-open-page-variant-outline', 'shimmer', 'emoticon-happy-outline', 'home-heart',
  'teddy-bear', 'baby-face-outline', 'baby-carriage', 'human-baby-changing-table',
  'cradle-outline', 'toy-brick-outline', 'puzzle-outline', 'balloon',
  'cake-variant-outline', 'gift-outline', 'party-popper', 'music-note-outline',
  'palette-outline', 'brush-outline', 'pencil-outline', 'alphabetical-variant',
  'numeric', 'school-outline', 'bag-personal-outline', 'tshirt-crew-outline',
  'shoe-sneaker', 'hanger', 'bathtub-outline', 'shower-head',
  'bed-outline', 'weather-night', 'white-balance-sunny', 'weather-partly-cloudy',
  'umbrella-outline', 'snowflake', 'flower-outline', 'tree-outline',
  'paw-outline', 'dog', 'cat', 'fish',
  'walk', 'run', 'bike', 'swim',
  'soccer', 'basketball', 'gamepad-variant-outline', 'camera-outline',
  'image-outline', 'car-outline', 'airplane', 'train',
  'map-marker-outline', 'beach', 'silverware-fork-knife', 'cup-outline',
  'food-apple-outline', 'carrot', 'tooth-outline', 'hand-wave-outline',
  'account-heart-outline', 'account-group-outline', 'chat-outline', 'clock-outline',
  'alarm', 'piggy-bank-outline', 'cart-outline', 'trophy-outline',
];

/**
 * Türkçe arama → kütüphanedeki İngilizce ad parçaları. Kütüphane adları
 * İngilizce; kullanıcı "kalp" yazınca `heart` ikonlarını da görsün. Anahtarlar
 * aksansız ve küçük harf (aramada aynı normalleştirme uygulanır).
 */
export const TR_ICON_ALIASES: Readonly<Record<string, readonly string[]>> = {
  yildiz: ['star'], kalp: ['heart'], ev: ['home', 'house'], kitap: ['book'],
  takvim: ['calendar'], bayrak: ['flag'], araba: ['car'], arac: ['car'],
  oyuncak: ['toy', 'teddy', 'puzzle', 'balloon'], ayicik: ['teddy'], ayi: ['teddy', 'bear'],
  muzik: ['music'], sarki: ['music'], ninni: ['music', 'weather-night'],
  banyo: ['bath', 'shower'], dus: ['shower'], uyku: ['sleep', 'bed', 'night'],
  yatak: ['bed'], gece: ['night', 'moon'], ay: ['moon'], gunes: ['sunny', 'sun'],
  yemek: ['food', 'silverware'], mama: ['food', 'bowl'], meyve: ['fruit', 'apple'],
  elma: ['apple'], havuc: ['carrot'], su: ['water', 'cup'], bardak: ['cup', 'glass'],
  bebek: ['baby'], cocuk: ['baby', 'human-child'], top: ['ball', 'soccer', 'basketball'],
  futbol: ['soccer'], cicek: ['flower'], agac: ['tree'], park: ['tree', 'nature'],
  okul: ['school'], kres: ['school', 'bag-personal'], canta: ['bag'],
  kalem: ['pencil'], resim: ['image', 'palette', 'brush'], boya: ['palette', 'brush'],
  oyun: ['gamepad', 'puzzle'], yapboz: ['puzzle'], hayvan: ['paw', 'dog', 'cat'],
  kopek: ['dog'], kedi: ['cat'], balik: ['fish'], kus: ['bird'],
  seyahat: ['airplane', 'car', 'bag', 'map'], tatil: ['beach', 'airplane'],
  deniz: ['beach', 'waves'], ucak: ['airplane'], tren: ['train'], bisiklet: ['bike'],
  yuruyus: ['walk'], adim: ['walk', 'shoe'], kosu: ['run'], yuzme: ['swim'],
  spor: ['run', 'soccer', 'swim', 'dumbbell'], kar: ['snow'], yagmur: ['rain', 'umbrella'],
  hava: ['weather'], dogumgunu: ['cake', 'gift', 'party'], pasta: ['cake'],
  hediye: ['gift'], parti: ['party', 'balloon'], balon: ['balloon'],
  kamera: ['camera'], fotograf: ['camera', 'image'], ani: ['camera', 'image', 'heart'],
  ayakkabi: ['shoe'], kiyafet: ['tshirt', 'hanger'], elbise: ['hanger', 'tshirt'],
  dis: ['tooth'], saat: ['clock', 'alarm'], alarm: ['alarm'], para: ['cash', 'piggy'],
  kumbara: ['piggy'], alisveris: ['cart', 'shopping'], aile: ['family', 'account-group'],
  arkadas: ['account-group'], kisi: ['account'], konusma: ['chat', 'comment'],
  kelime: ['alphabet', 'text'], harf: ['alphabet'], sayi: ['numeric'],
  gulumseme: ['emoticon', 'smile'], mutlu: ['emoticon-happy', 'smile'], el: ['hand'],
  ayak: ['foot', 'shoe'], kupa: ['trophy'], odul: ['trophy', 'medal'], yildonumu: ['cake', 'calendar-star'],
  not: ['note', 'notebook'], liste: ['format-list', 'checkbox'], kontrol: ['check'],
  harita: ['map'], konum: ['map-marker'], muzikal: ['music'], dans: ['dance'],
};

/** Türkçe karakterleri sadeleştirir, küçük harfe çevirir, boşlukları atar. */
export function normalizeQuery(q: string): string {
  return q
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/i̇/g, 'i')
    .replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .trim();
}

/**
 * Arama. Boş sorgu → başlangıç seçkisi. Aksi halde:
 *  1. Türkçe takma adların karşılıkları (sözcük tam eşleşirse ya da yazılan
 *     sözcük bir takma adın başıysa — "kal" → kalp),
 *  2. sorgunun kendisi (İngilizce ad parçası olarak),
 * kütüphane adlarında aranır. Önce ada **başı** eşleşenler, sonra içeren;
 * aynı ikonun `-outline` varyantı varsa o tercih edilmez, ikisi de listelenir.
 */
export function searchGlyphs(all: readonly string[], query: string, limit = 240): string[] {
  const q = normalizeQuery(query);
  if (!q) return SUGGESTED_GLYPHS.filter((g) => all.includes(g));

  const words = q.split(/\s+/).filter(Boolean);
  const terms = new Set<string>();
  for (const w of words) {
    terms.add(w.replace(/[^a-z0-9-]/g, ''));
    for (const [alias, targets] of Object.entries(TR_ICON_ALIASES)) {
      if (alias === w || (w.length >= 2 && alias.startsWith(w))) targets.forEach((t) => terms.add(t));
    }
  }
  terms.delete('');
  if (terms.size === 0) return [];

  const starts: string[] = [];
  const contains: string[] = [];
  for (const name of all) {
    if (!isAllowedGlyph(name)) continue;
    let hit: 'start' | 'contains' | null = null;
    for (const t of terms) {
      if (name === t || name.startsWith(`${t}-`) || name.startsWith(t)) { hit = 'start'; break; }
      if (name.includes(t)) hit = 'contains';
    }
    if (hit === 'start') starts.push(name);
    else if (hit === 'contains') contains.push(name);
    if (starts.length >= limit) break;
  }
  return [...starts, ...contains].slice(0, limit);
}
