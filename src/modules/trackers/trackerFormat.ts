import type {
  TrackerColor, TrackerItem, TrackerItemInput, TrackerRepeat,
} from '../../core/api/modules';

/**
 * Takip Sistemi sunum yardımcıları — React'e bağımlı değil, düz Node altında
 * test ediliyor (`scripts/tests/tracker-format.test.mjs`). Bu yüzden dosya
 * yalnızca silinebilir tip sözdizimi içerir ve değer olarak hiçbir şey içe
 * aktarmaz.
 *
 * Takip sistemi **tamamen kullanıcı tanımlıdır**: burada hazır ad, şablon ya
 * da öneri yok; yalnızca tarih/durum hesabı var.
 */

/** Takip sistemi adı ve öğe başlığı üst sınırları (sunucu şemasıyla aynı). */
export const TRACKER_NAME_MAX = 60;
export const ITEM_TITLE_MAX = 120;
export const ITEM_NOTE_MAX = 500;
/** Tek istekte gönderilebilecek en fazla öğe (sözleşme). */
export const ITEMS_PER_REQUEST_MAX = 50;

/**
 * Hatırlatma seçenekleri — dakika cinsinden "olaydan önce". "1 ay önce"
 * 30 gündür (sunucu tavanı `TRACKER_MAX_OFFSET_MIN` = 43200).
 */
export const TRACKER_OFFSET_CHOICES: readonly { value: number; label: string }[] = [
  { value: 0, label: 'Aynı gün' },
  { value: 1440, label: '1 gün önce' },
  { value: 2880, label: '2 gün önce' },
  { value: 10080, label: '1 hafta önce' },
  { value: 43200, label: '1 ay önce' },
];

/* ───────────────────────── tekrarlayan hatırlatma ───────────────────────── */

export type RepeatFreq = TrackerRepeat['freq'];

export const REPEAT_FREQ_CHOICES: readonly { value: RepeatFreq | null; label: string }[] = [
  { value: null, label: 'Yok' },
  { value: 'daily', label: 'Her gün' },
  { value: 'weekly', label: 'Her hafta' },
  { value: 'monthly', label: 'Her ay' },
];

/** Haftanın günleri Pazartesi'den başlar; değer JS `getDay()` (0 = Pazar). */
export const WEEKDAY_CHOICES: readonly { value: number; short: string; label: string }[] = [
  { value: 1, short: 'Pzt', label: 'Pazartesi' },
  { value: 2, short: 'Sal', label: 'Salı' },
  { value: 3, short: 'Çar', label: 'Çarşamba' },
  { value: 4, short: 'Per', label: 'Perşembe' },
  { value: 5, short: 'Cum', label: 'Cuma' },
  { value: 6, short: 'Cmt', label: 'Cumartesi' },
  { value: 0, short: 'Paz', label: 'Pazar' },
];

/** Aylık hatırlatmada seçilebilecek son gün — 29–31 her ayda yok. */
export const REPEAT_MONTH_DAY_MAX = 28;

/** Tekrar türü seçilince doldurulan başlangıç değerleri. */
export function defaultRepeat(freq: RepeatFreq, prev: TrackerRepeat | null = null, today: Date = new Date()): TrackerRepeat {
  const time = prev?.time ?? DEFAULT_NOTIFY_TIME;
  if (freq === 'daily') return { freq, time };
  if (freq === 'weekly') {
    return { freq, time, weekday: prev?.freq === 'weekly' ? prev.weekday : today.getDay() };
  }
  const day = prev?.freq === 'monthly' ? prev.day : Math.min(today.getDate(), REPEAT_MONTH_DAY_MAX);
  return { freq, time, day };
}

/** "Her gün 20:00", "Her hafta Pazartesi 09:00", "Her ayın 15'i 09:00". */
export function repeatLabel(r: TrackerRepeat | null | undefined): string | null {
  if (!r) return null;
  const time = normalizeTime(r.time) ?? r.time;
  if (r.freq === 'daily') return `Her gün ${time}`;
  if (r.freq === 'weekly') {
    const day = WEEKDAYS[r.weekday] ?? '';
    return `Her hafta ${day} ${time}`;
  }
  return `Her ayın ${r.day}. günü ${time}`;
}

/**
 * Sunucudan gelen değeri güvenle okur: bilinmeyen sıklık ya da aralık dışı
 * gün null sayılır (eski/bozuk kayıt bildirim planlamayı patlatmasın).
 */
export function sanitizeRepeat(r: unknown): TrackerRepeat | null {
  if (!r || typeof r !== 'object') return null;
  const v = r as Record<string, unknown>;
  const time = typeof v.time === 'string' ? normalizeTime(v.time) : null;
  if (!time) return null;
  if (v.freq === 'daily') return { freq: 'daily', time };
  if (v.freq === 'weekly') {
    const weekday = Number(v.weekday);
    return Number.isInteger(weekday) && weekday >= 0 && weekday <= 6 ? { freq: 'weekly', time, weekday } : null;
  }
  if (v.freq === 'monthly') {
    const day = Number(v.day);
    return Number.isInteger(day) && day >= 1 && day <= REPEAT_MONTH_DAY_MAX ? { freq: 'monthly', time, day } : null;
  }
  return null;
}

/** Yeni takip sisteminde seçili gelen hatırlatmalar. */
export const DEFAULT_TRACKER_OFFSETS: readonly number[] = [0, 1440];

/** Saati girilmemiş öğenin bildirim saati. */
export const DEFAULT_NOTIFY_TIME = '09:00';

/**
 * Seçilmemişse kullanılan renk. İkonun varsayılanı ve kuralları
 * `iconCatalog.ts`'te (kütüphaneden serbest seçim).
 */
export const DEFAULT_TRACKER_COLOR: TrackerColor = 'blue';

/* ───────────────────────── tarih yardımcıları ───────────────────────── */

const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];
const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)(?::\d{2})?$/;

/** 'SS:DD' ya da 'SS:DD:ss' → 'SS:DD'; geçersizse null. */
export function normalizeTime(time: string | null | undefined): string | null {
  if (!time) return null;
  const m = TIME_RE.exec(time);
  return m ? `${m[1]}:${m[2]}` : null;
}

/**
 * 'YYYY-AA-GG' + isteğe bağlı 'SS:DD' → yerel `Date`. Alanlar tek tek
 * veriliyor: `new Date('2026-11-20T09:00')` bazı ortamlarda UTC sayılıyor.
 */
export function localInstant(date: string, time: string | null | undefined = null): Date | null {
  const d = DATE_RE.exec(date);
  if (!d) return null;
  const t = normalizeTime(time);
  const [h, min] = t ? t.split(':').map(Number) : [0, 0];
  const at = new Date(Number(d[1]), Number(d[2]) - 1, Number(d[3]), h, min, 0, 0);
  return Number.isFinite(at.getTime()) ? at : null;
}

/** Yerel takvim günü 'YYYY-AA-GG'. */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** İki 'YYYY-AA-GG' arasındaki takvim günü farkı (b − a). */
export function dayDiff(a: string, b: string): number {
  const x = localInstant(a);
  const y = localInstant(b);
  if (!x || !y) return 0;
  // Yaz saati geçişlerinde 23/25 saatlik gün yuvarlamayla düzelir.
  return Math.round((y.getTime() - x.getTime()) / 86_400_000);
}

/** Öğenin bildirim anı: saati varsa o, yoksa günün 09:00'ı. */
export function itemNotifyInstant(
  item: Pick<TrackerItem, 'planned_date' | 'planned_time'>,
): Date | null {
  return localInstant(item.planned_date, normalizeTime(item.planned_time) ?? DEFAULT_NOTIFY_TIME);
}

/**
 * Gecikme anı: saati olan öğede o an, yalnızca günü olan öğede **günün
 * sonu** — "bugün" yapılacak bir öğe gün bitmeden gecikmiş sayılmaz.
 */
export function overdueAfter(item: Pick<TrackerItem, 'planned_date' | 'planned_time'>): Date | null {
  const time = normalizeTime(item.planned_time);
  if (time) return localInstant(item.planned_date, time);
  const start = localInstant(item.planned_date);
  if (!start) return null;
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1, 0, 0, 0, 0);
}

export function isItemOverdue(
  item: Pick<TrackerItem, 'planned_date' | 'planned_time' | 'status'>,
  now: Date = new Date(),
): boolean {
  if (item.status !== 'pending') return false;
  const at = overdueAfter(item);
  return at !== null && at.getTime() <= now.getTime();
}

/** "12 Ocak Pazartesi" — yıl, bu yıldan farklıysa eklenir. */
export function absoluteDateLabel(date: string, now: Date = new Date()): string {
  const at = localInstant(date);
  if (!at) return date;
  const base = `${at.getDate()} ${MONTHS[at.getMonth()]}`;
  const year = at.getFullYear() !== now.getFullYear() ? ` ${at.getFullYear()}` : '';
  return `${base}${year} ${WEEKDAYS[at.getDay()]}`;
}

/** "Bugün", "Yarın", "Dün" ya da "12 Ocak Pazartesi"; saat varsa " · 14:30". */
export function itemDateLabel(
  item: Pick<TrackerItem, 'planned_date' | 'planned_time'>,
  now: Date = new Date(),
): string {
  const diff = dayDiff(dayKey(now), item.planned_date);
  const day = diff === 0 ? 'Bugün'
    : diff === 1 ? 'Yarın'
      : diff === -1 ? 'Dün'
        : absoluteDateLabel(item.planned_date, now);
  const time = normalizeTime(item.planned_time);
  return time ? `${day} · ${time}` : day;
}

/**
 * Bildirim gövdesi — **mutlak** tarih. "Yarın" gibi göreli bir ifade
 * planlama anına göre hesaplanırdı ve bildirim çaldığında yanlış olurdu.
 */
export function notificationBody(
  item: Pick<TrackerItem, 'planned_date' | 'planned_time'>,
  now: Date = new Date(),
): string {
  const day = absoluteDateLabel(item.planned_date, now);
  const time = normalizeTime(item.planned_time);
  return time ? `${day} · ${time}` : day;
}

/* ───────────────────────── gruplama ───────────────────────── */

type Sortable = Pick<TrackerItem, 'id' | 'planned_date' | 'planned_time' | 'status'>;

function compareByPlan(a: Sortable, b: Sortable): number {
  const da = a.planned_date.localeCompare(b.planned_date);
  if (da !== 0) return da;
  // Saatsiz öğe günün sonunda değil başında durur — "gün içinde" demek.
  const ta = normalizeTime(a.planned_time) ?? '';
  const tb = normalizeTime(b.planned_time) ?? '';
  const dt = ta.localeCompare(tb);
  return dt !== 0 ? dt : a.id - b.id;
}

export type ItemGroups<T> = { overdue: T[]; upcoming: T[]; closed: T[] };

/**
 * Detay ekranının üç grubu: Geciken (eskiden yeniye), Yaklaşan (yakından
 * uzağa), Tamamlanan / Atlanan (en yeni plan üstte).
 */
export function groupItems<T extends Sortable>(items: readonly T[], now: Date = new Date()): ItemGroups<T> {
  const groups: ItemGroups<T> = { overdue: [], upcoming: [], closed: [] };
  for (const item of items) {
    if (item.status !== 'pending') groups.closed.push(item);
    else if (isItemOverdue(item, now)) groups.overdue.push(item);
    else groups.upcoming.push(item);
  }
  groups.overdue.sort(compareByPlan);
  groups.upcoming.sort(compareByPlan);
  groups.closed.sort((a, b) => compareByPlan(b, a));
  return groups;
}

/** "3/8"; hiç öğe yoksa null. */
export function progressLabel(done: number, total: number): string | null {
  if (!total) return null;
  return `${done}/${total}`;
}

/** 0–1 arası oran; öğe yoksa 0. */
export function progressRatio(done: number, total: number): number {
  if (!total) return 0;
  return Math.min(1, Math.max(0, done / total));
}

/**
 * Öğenin geçerli hatırlatmaları: öğenin kendi ayarı, yoksa takip sisteminin
 * varsayılanı, o da yoksa [0, 1440]. Boş dizi "hatırlatma yok" demektir ve
 * devralınmaz.
 */
export function effectiveOffsets(
  itemOffsets: number[] | null | undefined,
  trackerOffsets: number[] | null | undefined,
): number[] {
  if (Array.isArray(itemOffsets)) return itemOffsets;
  if (Array.isArray(trackerOffsets)) return trackerOffsets;
  return [...DEFAULT_TRACKER_OFFSETS];
}

/** Seçili hatırlatmaların tek satırlık özeti. */
export function offsetsLabel(offsets: readonly number[] | null | undefined): string {
  if (!offsets || offsets.length === 0) return 'Hatırlatma yok';
  const sorted = [...new Set(offsets)].sort((a, b) => b - a);
  return sorted
    .map((o) => TRACKER_OFFSET_CHOICES.find((c) => c.value === o)?.label
      ?? (o % 1440 === 0 ? `${o / 1440} gün önce` : `${o} dk önce`))
    .join(', ');
}

/**
 * Detay ekranındaki tek satırlık hatırlatma özeti: tekrarlayan kural ve öğe
 * uyarıları birlikte ("Her gün 20:00 · 1 gün önce, Aynı gün").
 */
export function reminderSummary(repeat: unknown, defaultOffsets: number[] | null | undefined): string {
  const parts: string[] = [];
  const r = repeatLabel(sanitizeRepeat(repeat));
  if (r) parts.push(r);
  const offsets = effectiveOffsets(null, defaultOffsets);
  if (offsets.length) parts.push(offsetsLabel(offsets));
  return parts.length ? parts.join(' · ') : 'Hatırlatma yok';
}

/* ───────────────────────── form taslağı ───────────────────────── */

/** Kurulum penceresindeki tek takvim satırı. */
export type ItemDraft = { key: string; title: string; date: string; time: string | null };

/**
 * "+ Öğe ekle" ile açılan yeni satırın tarihi: bir önceki satırın tarihi
 * (aynı gün art arda öğe girmek en sık durum), ilk satırda bugün.
 */
export function nextDraftDate(rows: readonly ItemDraft[], today: string): string {
  const last = rows[rows.length - 1];
  return last?.date || today;
}

/**
 * Taslağı doğrular; sorun varsa kullanıcıya gösterilecek metni döner.
 * Tamamen boş satır (başlık yok) yok sayılır — kullanıcı "+ Öğe ekle"ye
 * basıp vazgeçmiş olabilir.
 */
export function validateDraft(name: string, rows: readonly ItemDraft[]): string | null {
  if (!name.trim()) return 'Takip sistemine bir ad ver.';
  if (name.trim().length > TRACKER_NAME_MAX) return `Ad en fazla ${TRACKER_NAME_MAX} karakter olabilir.`;
  const filled = rows.filter((r) => r.title.trim());
  if (filled.length > ITEMS_PER_REQUEST_MAX) {
    return `Tek seferde en fazla ${ITEMS_PER_REQUEST_MAX} öğe eklenebilir.`;
  }
  for (const r of filled) {
    if (!DATE_RE.test(r.date)) return `"${r.title.trim()}" için bir tarih seç.`;
  }
  return null;
}

/** Dolu taslak satırlarını sunucu girdisine çevirir. */
export function draftToInputs(rows: readonly ItemDraft[]): TrackerItemInput[] {
  return rows
    .filter((r) => r.title.trim())
    .map((r) => ({
      sync_uuid: newSyncUuid(),
      title: r.title.trim().slice(0, ITEM_TITLE_MAX),
      planned_date: r.date,
      planned_time: normalizeTime(r.time),
    }));
}

/**
 * RFC 4122 v4 biçiminde kimlik. Kriptografik güç gerekmiyor: yalnızca aynı
 * isteğin yeniden denenmesinde çift kayıt oluşmasın diye (sunucu
 * `sync_uuid` ile idempotent).
 */
export function newSyncUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/**
 * Sunucunun 422 yanıtındaki alan hatalarını tek satıra indirir. Toplu öğe
 * anahtarları (`items.1.planned_date`) kullanıcının gördüğü sıra numarasına
 * çevrilir ("2. öğe: …"), çünkü kurulum penceresi öğeleri numarayla gösteriyor.
 * Alan hatası yoksa null — çağıran sunucunun genel mesajını gösterir.
 */
export function describeFieldErrors(fields: Record<string, string> | null | undefined): string | null {
  if (!fields) return null;
  const entries = Object.entries(fields);
  if (entries.length === 0) return null;
  const [key, message] = entries[0];
  const m = /^items\.(\d+)\./.exec(key);
  return m ? `${Number(m[1]) + 1}. öğe: ${message}` : message;
}
