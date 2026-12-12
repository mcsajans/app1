/**
 * Aylık aktivite takviminin saf yardımcıları (React yok, değer importu yok —
 * node testlerinden çağrılır).
 */

export type DotKey = 'activities' | 'tasks' | 'reminders' | 'trackers';

export const CALENDAR_DOTS: readonly { key: DotKey; label: string }[] = [
  { key: 'activities', label: 'Aktivite' },
  { key: 'tasks', label: 'Görev' },
  { key: 'reminders', label: 'Hatırlatıcı' },
  { key: 'trackers', label: 'Takip' },
];

/** Pazartesi ile başlar (TR takvimi). */
export const WEEKDAY_HEADERS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'] as const;

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

const pad = (n: number) => String(n).padStart(2, '0');

/** 'YYYY-AA' + n ay. */
export function shiftMonth(month: string, n: number): string {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7)) - 1 + n;
  const yy = y + Math.floor(m / 12);
  const mm = ((m % 12) + 12) % 12;
  return `${yy}-${pad(mm + 1)}`;
}

/** "Aralık 2026". */
export function monthTitle(month: string): string {
  return `${MONTHS[Number(month.slice(5, 7)) - 1] ?? ''} ${month.slice(0, 4)}`;
}

/** "12 Aralık Cumartesi". */
export function dayTitle(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  if (!y || !m || !d) return date;
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${d} ${MONTHS[m - 1]} ${DAYS[wd]}`;
}

/**
 * Ayın haftalara bölünmüş ızgarası; ay dışındaki hücreler `null`.
 * Satırlar Pazartesi'den başlar; 4–6 satır.
 */
export function monthGrid(month: string): (string | null)[][] {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  const daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate();
  // getUTCDay: 0 = Pazar → Pazartesi başlangıçlı indeks.
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= daysIn; d += 1) cells.push(`${y}-${pad(m)}-${pad(d)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

const FEED_LABELS: Record<string, string> = {
  breast: 'Emzirme',
  bottle_breastmilk: 'Biberon (anne sütü)',
  bottle_formula: 'Biberon (mama)',
  solid: 'Ek gıda',
  water: 'Su',
};
const SLEEP_LABELS: Record<string, string> = { night: 'Gece uykusu', nap: 'Gündüz uykusu' };
const DIAPER_LABELS: Record<string, string> = { cis: 'Bez · çiş', kaka: 'Bez · kaka', karisik: 'Bez · karışık', kuru: 'Bez · kuru' };

/** Takvim listesindeki bakım kaydı başlığı. */
export function activityTitle(a: { kind: string; subtype: string | null }): string {
  const sub = a.subtype ?? '';
  if (a.kind === 'feeding') return FEED_LABELS[sub] ?? 'Beslenme';
  if (a.kind === 'sleep') return SLEEP_LABELS[sub] ?? 'Uyku';
  if (a.kind === 'diaper') return DIAPER_LABELS[sub] ?? 'Bez değişimi';
  return 'Kayıt';
}
