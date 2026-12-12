/**
 * Cihazda planlı bildirimleri listelenebilir satırlara çevirir — saf, React'siz
 * ve değer importu yok (node testlerinden çağrılır).
 *
 * Hatırlatıcılar ekranındaki "Cihazda planlı bildirim" kartına dokununca
 * açılan liste bunu kullanır (görev listesi G3). Kaynak
 * `Notifications.getAllScheduledNotificationsAsync()`; her isteğin
 * `content.data.kind` alanı planlayıcıda yazılıyor (scheduler.ts):
 *
 *   - `reminder` → `reminderId`
 *   - `task`     → `taskId`
 *   - `tracker`  → `trackerId` + (`itemId` | `repeat: true`)
 *
 * Canlı sayaç / müzik / görev "şu an" bildirimleri planlı değil; listeye girmez.
 */

export type ScheduledLike = {
  identifier: string;
  content: { title?: string | null; body?: string | null; data?: Record<string, unknown> | null };
  trigger: unknown;
};

export type ScheduledKind = 'reminder' | 'task' | 'tracker';

export type ScheduledEntry = {
  id: string;
  kind: ScheduledKind;
  /** reminderId / taskId / tracker öğesi kimliği (tekrarda tracker kimliği). */
  sourceId: number;
  trackerId: number | null;
  /** Takip sisteminin tekrarlayan hatırlatması mı (öğe değil). */
  trackerRepeat: boolean;
  /** Gecikmiş görev merdiveni basamağı. */
  overdue: boolean;
  title: string;
  body: string | null;
  /** Bir sonraki çalma anı; çözülemezse null. */
  at: Date | null;
  /** Tetikleyici kendisi tekrarlıyorsa etiketi ("Her gün 09:00"); tek seferlikse null. */
  triggerRepeat: string | null;
  /** Ön uyarı (dk); 0 ya da yoksa null. */
  offsetMin: number | null;
};

const KINDS: readonly string[] = ['reminder', 'task', 'tracker'];

/** expo-notifications haftalık tetikleyici: 1 = Pazar … 7 = Cumartesi. */
const WEEKDAY_NAMES = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const MONTH_NAMES = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

const pad = (n: number) => String(n).padStart(2, '0');
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

type Trig = Record<string, unknown> & { type?: string };

/** Tetikleyicinin bir sonraki çalma anı (yerel saat). */
export function nextFireAt(trigger: unknown, now: Date): Date | null {
  if (!trigger || typeof trigger !== 'object') return null;
  const t = trigger as Trig;
  const hour = num(t.hour) ?? 0;
  const minute = num(t.minute) ?? 0;

  switch (t.type) {
    case 'date': {
      const v = num(t.value) ?? (t.value instanceof Date ? t.value.getTime() : null);
      return v === null ? null : new Date(v);
    }
    case 'daily': {
      const d = new Date(now);
      d.setHours(hour, minute, 0, 0);
      if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1);
      return d;
    }
    case 'weekly': {
      const weekday = num(t.weekday);
      if (weekday === null) return null;
      const d = new Date(now);
      d.setHours(hour, minute, 0, 0);
      const diff = (weekday - 1 - d.getDay() + 7) % 7;
      d.setDate(d.getDate() + diff);
      if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 7);
      return d;
    }
    case 'monthly': {
      const day = num(t.day);
      if (day === null) return null;
      for (let i = 0; i < 14; i += 1) {
        const d: Date = new Date(now.getFullYear(), now.getMonth() + i, day, hour, minute, 0, 0);
        // Ayın o günü yoksa (31 Şubat) Date taşar; o ay atlanır.
        if (d.getDate() !== day) continue;
        if (d.getTime() > now.getTime()) return d;
      }
      return null;
    }
    case 'yearly': {
      const day = num(t.day);
      const month = num(t.month);
      if (day === null || month === null) return null;
      for (let i = 0; i < 9; i += 1) {
        const d: Date = new Date(now.getFullYear() + i, month, day, hour, minute, 0, 0);
        if (d.getDate() !== day) continue;
        if (d.getTime() > now.getTime()) return d;
      }
      return null;
    }
    case 'calendar': {
      // iOS: tarih bileşenleri. Tam tarihse doğrudan; değilse çözülemedi sayılır.
      const c = (t.dateComponents ?? {}) as Record<string, unknown>;
      const y = num(c.year); const mo = num(c.month); const dd = num(c.day);
      if (y !== null && mo !== null && dd !== null) {
        return new Date(y, mo - 1, dd, num(c.hour) ?? 0, num(c.minute) ?? 0, 0, 0);
      }
      return null;
    }
    default:
      return null;
  }
}

/** Kendiliğinden tekrar eden tetikleyicinin etiketi; tek seferlikse null. */
export function triggerRepeatLabel(trigger: unknown): string | null {
  if (!trigger || typeof trigger !== 'object') return null;
  const t = trigger as Trig;
  const time = `${pad(num(t.hour) ?? 0)}:${pad(num(t.minute) ?? 0)}`;
  switch (t.type) {
    case 'daily':
      return `Her gün ${time}`;
    case 'weekly': {
      const w = num(t.weekday);
      return w === null ? `Her hafta ${time}` : `Her ${WEEKDAY_NAMES[(w - 1 + 7) % 7]} ${time}`;
    }
    case 'monthly':
      return `Her ayın ${num(t.day) ?? '?'}. günü ${time}`;
    case 'yearly': {
      const m = num(t.month);
      return `Her yıl ${num(t.day) ?? '?'} ${m === null ? '' : MONTH_NAMES[m] ?? ''} ${time}`.replace(/\s+/g, ' ');
    }
    case 'calendar':
      return t.repeats === true ? 'Tekrarlı' : null;
    default:
      return null;
  }
}

/** Planlı istekleri satırlara çevirir; bizim olmayanları atar, zamana göre sıralar. */
export function toScheduledEntries(list: ScheduledLike[], now: Date): ScheduledEntry[] {
  const out: ScheduledEntry[] = [];
  for (const req of list) {
    const data = (req.content.data ?? {}) as Record<string, unknown>;
    const kind = typeof data.kind === 'string' ? data.kind : '';
    if (!KINDS.includes(kind)) continue;
    // Görevin "şu an sürüyor" bildirimi planlı değil, kalıcı bildirim.
    if (data.live === true) continue;

    const trackerRepeat = kind === 'tracker' && data.repeat === true;
    const sourceId = kind === 'reminder'
      ? num(data.reminderId)
      : kind === 'task'
        ? num(data.taskId)
        : trackerRepeat ? num(data.trackerId) : num(data.itemId);
    if (sourceId === null) continue;

    const offset = num(data.offsetMin);
    out.push({
      id: req.identifier,
      kind: kind as ScheduledKind,
      sourceId,
      trackerId: kind === 'tracker' ? num(data.trackerId) : null,
      trackerRepeat,
      overdue: data.overdue === true,
      title: (req.content.title ?? '').trim() || 'Bildirim',
      body: (req.content.body ?? '').trim() || null,
      at: nextFireAt(req.trigger, now),
      triggerRepeat: triggerRepeatLabel(req.trigger),
      offsetMin: offset && offset > 0 ? offset : null,
    });
  }
  return out.sort((a, b) => {
    if (a.at && b.at) return a.at.getTime() - b.at.getTime();
    if (a.at) return -1;
    if (b.at) return 1;
    return a.title.localeCompare(b.title, 'tr');
  });
}

/** "Bugün 21:00" / "Yarın 07:30" / "14 Ara Pzt 09:00". */
const DAY_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const MONTH_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
export function fireAtLabel(at: Date | null, now: Date): string {
  if (!at) return 'Zamanı bilinmiyor';
  const time = `${pad(at.getHours())}:${pad(at.getMinutes())}`;
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOf(at) - startOf(now)) / 86_400_000);
  if (diffDays === 0) return `Bugün ${time}`;
  if (diffDays === 1) return `Yarın ${time}`;
  const year = at.getFullYear() !== now.getFullYear() ? ` ${at.getFullYear()}` : '';
  return `${at.getDate()} ${MONTH_SHORT[at.getMonth()]}${year} ${DAY_SHORT[at.getDay()]} ${time}`;
}

/** "30 dk önce" / "1 gün önce" — ön uyarı etiketi. */
export function offsetLabel(min: number): string {
  if (min % 1440 === 0) return `${min / 1440} gün önce uyarı`;
  if (min % 60 === 0) return `${min / 60} sa önce uyarı`;
  return `${min} dk önce uyarı`;
}
