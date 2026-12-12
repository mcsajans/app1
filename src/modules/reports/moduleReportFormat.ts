/**
 * Modül içi rapor metinleri — saf, React'siz (node testlerinden çağrılır).
 *
 * "Bugün" kartı ve rapor ekranındaki toplam kutuları aynı cümleleri
 * kullanır; iki yerde ayrı yazılsaydı aynı sayı iki farklı biçimde
 * görünebilirdi.
 */

export type ReportModuleKey = 'sleep' | 'feeding' | 'diaper';
export type ReportPeriodKey = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

export const REPORT_PERIOD_KEYS = ['daily', 'weekly', 'monthly', 'yearly', 'custom'] as const;
export const REPORT_PERIOD_LABELS: Record<ReportPeriodKey, string> = {
  daily: 'Günlük',
  weekly: 'Haftalık',
  monthly: 'Aylık',
  yearly: 'Yıllık',
  custom: 'Özel',
};

export const REPORT_MODULE_TITLES: Record<ReportModuleKey, string> = {
  sleep: 'Uyku raporu',
  feeding: 'Beslenme raporu',
  diaper: 'Bez raporu',
};

/** Sunucudaki `MODULE_REPORT_MAX_DAYS` ile aynı. */
export const MODULE_REPORT_MAX_DAYS = 366;

/** "11 sa 20 dk" / "45 dk" / "0 dk". */
export function durationText(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.round((s % 3600) / 60);
  if (h === 0) return `${m} dk`;
  return m > 0 ? `${h} sa ${m} dk` : `${h} sa`;
}

const num = (v: number | undefined) => Math.round(Number(v ?? 0) * 10) / 10;
const n = (t: Record<string, number>, k: string) => Number(t[k] ?? 0);

/**
 * Ekranın üstündeki "Bugün" kartının ana cümlesi ve alt satırı.
 * Kayıt yoksa ana cümle bunu açıkça söyler (sıfırlı cümle yerine).
 */
export function todayLines(module: ReportModuleKey, t: Record<string, number>): { headline: string; detail: string | null } {
  if (module === 'sleep') {
    if (n(t, 'session_count') === 0) return { headline: 'Bugün henüz uyku kaydı yok', detail: null };
    return {
      headline: `Bugün toplam ${durationText(n(t, 'total_sec'))} uyundu`,
      detail: [
        `${n(t, 'session_count')} uyku`,
        n(t, 'night_sec') > 0 ? `gece ${durationText(n(t, 'night_sec'))}` : null,
        n(t, 'nap_sec') > 0 ? `gündüz ${durationText(n(t, 'nap_sec'))}` : null,
        n(t, 'wake_count') > 0 ? `${n(t, 'wake_count')} uyanma` : null,
      ].filter(Boolean).join(' · '),
    };
  }
  if (module === 'feeding') {
    if (n(t, 'count') === 0) return { headline: 'Bugün henüz beslenme kaydı yok', detail: null };
    const parts = [
      n(t, 'bottle_ml') > 0 ? `${num(n(t, 'bottle_ml'))} ml biberon` : null,
      n(t, 'breast_sec') > 0 ? `${durationText(n(t, 'breast_sec'))} emzirme` : null,
    ].filter(Boolean);
    return {
      headline: parts.length ? `Bugün ${parts.join(', ')}` : `Bugün ${n(t, 'count')} beslenme`,
      detail: [
        `${n(t, 'count')} öğün`,
        n(t, 'formula_ml') > 0 ? `mama ${num(n(t, 'formula_ml'))} ml` : null,
        n(t, 'breastmilk_ml') > 0 ? `anne sütü ${num(n(t, 'breastmilk_ml'))} ml` : null,
        n(t, 'solid_count') > 0 ? `${n(t, 'solid_count')} ek gıda` : null,
      ].filter(Boolean).join(' · '),
    };
  }
  if (n(t, 'count') === 0) return { headline: 'Bugün henüz bez kaydı yok', detail: null };
  return {
    headline: `Bugün ${n(t, 'count')} bez değiştirildi`,
    detail: [
      n(t, 'wet_count') > 0 ? `çiş ${n(t, 'wet_count')}` : null,
      n(t, 'dirty_count') > 0 ? `kaka ${n(t, 'dirty_count')}` : null,
      n(t, 'dry_count') > 0 ? `kuru ${n(t, 'dry_count')}` : null,
    ].filter(Boolean).join(' · ') || null,
  };
}

/** Rapor ekranındaki toplam kutuları. */
export function totalTiles(module: ReportModuleKey, t: Record<string, number>, days: number):
  { label: string; value: string; hint?: string }[] {
  const perDay = days > 1;
  if (module === 'sleep') {
    return [
      { label: 'Toplam uyku', value: durationText(n(t, 'total_sec')), hint: `${n(t, 'session_count')} uyku` },
      { label: 'Gece / gündüz', value: `${durationText(n(t, 'night_sec'))} / ${durationText(n(t, 'nap_sec'))}` },
      perDay
        ? { label: 'Günlük ortalama', value: durationText(n(t, 'avg_sec_per_day')) }
        : { label: 'Uyanma', value: String(n(t, 'wake_count')) },
      { label: 'En uzun uyku', value: durationText(n(t, 'longest_sec')) },
    ];
  }
  if (module === 'feeding') {
    return [
      { label: 'Öğün', value: String(n(t, 'count')), hint: perDay ? `günde ${num(n(t, 'avg_count_per_day'))}` : undefined },
      { label: 'Biberon', value: `${num(n(t, 'bottle_ml'))} ml`, hint: perDay ? `günde ${n(t, 'avg_ml_per_day')} ml` : undefined },
      { label: 'Emzirme', value: durationText(n(t, 'breast_sec')), hint: `${n(t, 'breast_count')} kez` },
      { label: 'Ek gıda', value: String(n(t, 'solid_count')) },
    ];
  }
  return [
    { label: 'Toplam bez', value: String(n(t, 'count')), hint: perDay ? `günde ${num(n(t, 'avg_per_day'))}` : undefined },
    { label: 'Çiş', value: String(n(t, 'wet_count')) },
    { label: 'Kaka', value: String(n(t, 'dirty_count')) },
    { label: 'Kuru', value: String(n(t, 'dry_count')) },
  ];
}

/** "1 Kas – 7 Kas 2026" / "12 Ara 2026". */
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
export function rangeTitle(start: string, end: string): string {
  const fmt = (v: string, year: boolean) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    if (!m) return v;
    return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]}${year ? ` ${m[1]}` : ''}`;
  };
  if (start === end) return fmt(start, true);
  return `${fmt(start, start.slice(0, 4) !== end.slice(0, 4))} – ${fmt(end, true)}`;
}

/** Özel aralığın gün sayısı (bitiş dâhil); geçersizse null. */
export function customRangeDays(start: string | null, end: string | null): number | null {
  if (!start || !end) return null;
  const a = Date.parse(`${start}T00:00:00Z`);
  const b = Date.parse(`${end}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return null;
  return Math.round((b - a) / 86_400_000) + 1;
}
