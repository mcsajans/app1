import dayjs, { Dayjs } from 'dayjs';

export type Age = {
  totalDays: number;
  weeks: number;
  months: number;
  days: number;
  label: string;
};

function label(totalDays: number, months: number, days: number): string {
  // 0–30 gün: gün cinsinden. Hafta gösterimi ebeveyn için daha az somut.
  if (months === 0) return `${totalDays} günlük`;
  if (months < 24) return days > 0 ? `${months} ay ${days} gün` : `${months} ay`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m > 0 ? `${y} yaş ${m} ay` : `${y} yaş`;
}

function breakdown(from: Dayjs, to: Dayjs): Omit<Age, 'label'> {
  const today = to.startOf('day');
  const born = from.startOf('day');
  const totalDays = Math.max(0, today.diff(born, 'day'));
  const months = Math.max(0, to.diff(from, 'month'));
  const afterMonth = from.add(months, 'month').startOf('day');
  const days = Math.max(0, today.diff(afterMonth, 'day'));
  return { totalDays, weeks: Math.floor(totalDays / 7), months, days };
}

/**
 * Doğum tarihinden tam ay + kalan gün hesaplar (takvim ayı uzunlukları dikkate
 * alınır). Yaş saklanmaz, her gösterimde `birth_date`'ten türetilir.
 */
export function calcAge(birthDate: string, now: Dayjs = dayjs()): Age {
  const b = dayjs(birthDate);
  if (!b.isValid()) return { totalDays: 0, weeks: 0, months: 0, days: 0, label: '-' };
  const parts = breakdown(b, now);
  return { ...parts, label: label(parts.totalDays, parts.months, parts.days) };
}

