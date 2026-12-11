import type {
  TrackerEntry, TrackerEntryValue, TrackerField, TrackerFieldType,
} from '../../core/api/modules';
import type { IconName } from '../../components/Icon';

/**
 * Takip Sistemi **veri alanları** ve **veri kayıtları** — saf yardımcılar.
 *
 * Kullanıcı kurulumda kendi alanlarını tanımlar (tarih & saat, metin,
 * çoktan seçmeli, çoklu seçim, sayı), sonra takip sisteminin ekranından bu
 * alanlarla kayıt girer. Burada HAZIR ALAN, şablon ya da öneri YOKTUR: her
 * etiket, birim ve seçenek kullanıcı içeriğidir (AGENTS.md, sağlık içeriği
 * yasağı).
 *
 * React'e bağımlı değil; düz Node altında test ediliyor
 * (`scripts/tests/tracker-fields.test.mjs`). Bu yüzden yalnızca silinebilir
 * tip sözdizimi içerir ve değer olarak hiçbir şey içe aktarmaz.
 */

/** Sunucu sınırlarıyla aynı (`src/lib/trackers.ts`). */
export const MAX_FIELDS = 20;
export const MAX_OPTIONS = 30;
export const FIELD_LABEL_MAX = 60;
export const FIELD_OPTION_MAX = 60;
export const FIELD_UNIT_MAX = 16;
export const ENTRY_TEXT_MAX = 1000;

export const FIELD_TYPE_CHOICES: readonly { type: TrackerFieldType; label: string; icon: IconName }[] = [
  { type: 'datetime', label: 'Tarih & Saat', icon: 'calendar' },
  { type: 'text', label: 'Metin', icon: 'fieldText' },
  { type: 'single', label: 'Çoktan Seçmeli', icon: 'fieldSingle' },
  { type: 'multi', label: 'Çoklu Seçim', icon: 'fieldMulti' },
  { type: 'number', label: 'Sayı', icon: 'fieldNumber' },
];

export function fieldTypeLabel(type: TrackerFieldType): string {
  return FIELD_TYPE_CHOICES.find((c) => c.type === type)?.label ?? type;
}

export const isChoiceType = (type: TrackerFieldType): boolean => type === 'single' || type === 'multi';

/* ───────────────────────── alan tanımı taslağı ───────────────────────── */

/** Formdaki alan: seçenekler boş satır içerebilir, kayıtta temizlenir. */
export type FieldDraft = {
  key: string;
  type: TrackerFieldType;
  label: string;
  options: string[];
  unit: string;
};

/** Sunucunun kabul ettiği biçimde (`[a-z0-9_-]{1,24}`) benzersiz anahtar. */
export function newFieldKey(taken: readonly string[] = [], random: () => number = Math.random): string {
  for (;;) {
    const key = `f${Math.floor(random() * 36 ** 6).toString(36).padStart(6, '0')}`;
    if (!taken.includes(key)) return key;
  }
}

export function newFieldDraft(type: TrackerFieldType, taken: readonly string[] = []): FieldDraft {
  return {
    key: newFieldKey(taken),
    type,
    label: '',
    // Seçmeli alan iki boş seçenekle açılır: en az iki seçenek gerekiyor.
    options: isChoiceType(type) ? ['', ''] : [],
    unit: '',
  };
}

export function fieldToDraft(f: TrackerField): FieldDraft {
  return { key: f.key, type: f.type, label: f.label, options: [...(f.options ?? [])], unit: f.unit ?? '' };
}

/**
 * Taslakları sunucu girdisine çevirir ve doğrular. Sorun varsa
 * kullanıcıya gösterilecek ilk hata döner, alan listesi null olur.
 */
export function cleanFields(drafts: readonly FieldDraft[]): { fields: TrackerField[] | null; error: string | null } {
  if (drafts.length > MAX_FIELDS) return { fields: null, error: `En fazla ${MAX_FIELDS} veri alanı eklenebilir.` };
  const out: TrackerField[] = [];
  for (let i = 0; i < drafts.length; i += 1) {
    const d = drafts[i];
    const label = d.label.trim();
    if (!label) return { fields: null, error: `${i + 1}. veri alanına bir ad ver.` };
    if (label.length > FIELD_LABEL_MAX) {
      return { fields: null, error: `"${label}" adı en fazla ${FIELD_LABEL_MAX} karakter olabilir.` };
    }
    const field: TrackerField = { key: d.key, type: d.type, label };
    if (isChoiceType(d.type)) {
      const options = d.options.map((o) => o.trim()).filter(Boolean);
      if (options.length < 2) return { fields: null, error: `"${label}" alanına en az 2 seçenek ekle.` };
      if (options.length > MAX_OPTIONS) {
        return { fields: null, error: `"${label}" alanında en fazla ${MAX_OPTIONS} seçenek olabilir.` };
      }
      const seen = new Set<string>();
      for (const o of options) {
        const k = o.toLocaleLowerCase('tr');
        if (seen.has(k)) return { fields: null, error: `"${label}" alanında "${o}" iki kez yazılmış.` };
        seen.add(k);
      }
      field.options = options;
    }
    if (d.type === 'number' && d.unit.trim()) field.unit = d.unit.trim().slice(0, FIELD_UNIT_MAX);
    out.push(field);
  }
  return { fields: out, error: null };
}

/* ───────────────────────── kayıt taslağı ───────────────────────── */

/**
 * Formdaki değerler: metin/sayı/tarih-saat dizge (sayı ham girdi, tarih-saat
 * 'YYYY-AA-GGTSS:DD' ya da boş), tek seçim dizge, çoklu seçim dizi.
 */
export type EntryDraft = Record<string, string | string[]>;

export function emptyEntryDraft(fields: readonly TrackerField[]): EntryDraft {
  const d: EntryDraft = {};
  for (const f of fields) d[f.key] = f.type === 'multi' ? [] : '';
  return d;
}

export function entryToDraft(fields: readonly TrackerField[], entry: Pick<TrackerEntry, 'values'>): EntryDraft {
  const d = emptyEntryDraft(fields);
  for (const f of fields) {
    const v = entry.values[f.key];
    if (v === undefined || v === null) continue;
    if (f.type === 'multi') d[f.key] = Array.isArray(v) ? v.filter((x) => (f.options ?? []).includes(x)) : [];
    else if (f.type === 'number') d[f.key] = typeof v === 'number' ? formatNumber(v) : String(v);
    else if (f.type === 'single') d[f.key] = typeof v === 'string' && (f.options ?? []).includes(v) ? v : '';
    else d[f.key] = String(v);
  }
  return d;
}

/** "12,5" ve "12.5" ikisi de 12.5; boş → null; geçersiz → NaN. */
export function parseNumberInput(raw: string): number | null {
  const t = raw.trim().replace(/\s/g, '').replace(',', '.');
  if (!t) return null;
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return NaN;
  return Number(t);
}

/** Taslağı sunucu değerlerine çevirir; boş alanlar gönderilmez. */
export function draftToValues(
  fields: readonly TrackerField[],
  draft: EntryDraft,
): { values: Record<string, TrackerEntryValue>; error: string | null } {
  const values: Record<string, TrackerEntryValue> = {};
  for (const f of fields) {
    const v = draft[f.key];
    if (f.type === 'multi') {
      const picked = (f.options ?? []).filter((o) => Array.isArray(v) && v.includes(o));
      if (picked.length) values[f.key] = picked;
      continue;
    }
    const s = typeof v === 'string' ? v.trim() : '';
    if (!s) continue;
    if (f.type === 'number') {
      const n = parseNumberInput(s);
      if (n === null) continue;
      if (!Number.isFinite(n)) return { values: {}, error: `${f.label}: geçerli bir sayı gir.` };
      values[f.key] = n;
    } else if (f.type === 'text') {
      if (s.length > ENTRY_TEXT_MAX) return { values: {}, error: `${f.label}: en fazla ${ENTRY_TEXT_MAX} karakter.` };
      values[f.key] = s;
    } else if (f.type === 'datetime') {
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) return { values: {}, error: `${f.label}: tarih ve saat seç.` };
      values[f.key] = s;
    } else {
      values[f.key] = s;
    }
  }
  return { values, error: null };
}

/** Tarih & saat taslağını parçalarına ayırır / birleştirir. */
export function splitDateTime(v: string | string[] | undefined): { date: string | null; time: string | null } {
  const s = typeof v === 'string' ? v : '';
  const m = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?$/.exec(s);
  return { date: m?.[1] ?? null, time: m?.[2] ?? null };
}

export function joinDateTime(date: string | null, time: string | null): string {
  if (!date) return '';
  return `${date}T${time ?? '00:00'}`;
}

/* ───────────────────────── gösterim ───────────────────────── */

const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

const pad = (n: number) => String(n).padStart(2, '0');

/** Türkçe ondalık virgül; gereksiz sıfırlar yok. */
export function formatNumber(n: number): string {
  return String(Math.round(n * 1e6) / 1e6).replace('.', ',');
}

/** '2026-12-11T09:30' → "11 Aralık 2026 · 09:30". */
export function formatLocalDateTime(v: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})$/.exec(v);
  if (!m) return v;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? ''} ${m[1]} · ${m[4]}`;
}

/** Tek bir değerin okunur hâli; değer yoksa null. */
export function formatFieldValue(field: TrackerField, value: TrackerEntryValue | undefined): string | null {
  if (value === undefined || value === null) return null;
  switch (field.type) {
    case 'number': {
      if (typeof value !== 'number') return null;
      return field.unit ? `${formatNumber(value)} ${field.unit}` : formatNumber(value);
    }
    case 'datetime':
      return typeof value === 'string' ? formatLocalDateTime(value) : null;
    case 'multi':
      return Array.isArray(value) && value.length ? value.join(', ') : null;
    default:
      return typeof value === 'string' && value ? value : null;
  }
}

/**
 * Kaydın satırları — yalnızca GÜNCEL tanımda olan ve dolu alanlar, tanım
 * sırasıyla. Tanımdan kaldırılmış alanın değeri gösterilmez.
 */
export function entryLines(
  fields: readonly TrackerField[],
  entry: Pick<TrackerEntry, 'values'>,
): { key: string; label: string; text: string }[] {
  const out: { key: string; label: string; text: string }[] = [];
  for (const f of fields) {
    const text = formatFieldValue(f, entry.values[f.key]);
    if (text !== null) out.push({ key: f.key, label: f.label, text });
  }
  return out;
}

/** Kaydın zamanı: "Bugün · 14:30", "Dün · 08:00", "12 Ocak 2026 · 09:15". */
export function recordedAtLabel(iso: string, now: Date = new Date()): string {
  const at = new Date(iso);
  if (!Number.isFinite(at.getTime())) return iso;
  const time = `${pad(at.getHours())}:${pad(at.getMinutes())}`;
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((day(now) - day(at)) / 86_400_000);
  if (diff === 0) return `Bugün · ${time}`;
  if (diff === 1) return `Dün · ${time}`;
  return `${at.getDate()} ${MONTHS[at.getMonth()]} ${at.getFullYear()} · ${time}`;
}

/** Yerel `Date` → 'YYYY-AA-GG' ve 'SS:DD' (kayıt zamanı seçicisi için). */
export function localParts(d: Date): { date: string; time: string } {
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

/** Yerel gün + saat → ISO (UTC). Alanlar tek tek verilir (ayrıştırma UTC sanmasın). */
export function localToIso(date: string, time: string): string | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  if (!d || !t) return null;
  const at = new Date(Number(d[1]), Number(d[2]) - 1, Number(d[3]), Number(t[1]), Number(t[2]), 0, 0);
  return Number.isFinite(at.getTime()) ? at.toISOString() : null;
}
