/**
 * 1.0.1 görev listesi saf modülleri:
 *   - src/core/notifications/scheduledList.ts   (G3 planlı bildirim listesi)
 *   - src/components/activityCalendarFormat.ts  (G4 aylık takvim)
 *   - src/modules/reports/moduleReportFormat.ts (G1 modül içi rapor metinleri)
 *
 *     node scripts/tests/calendar-reports.test.mjs
 */
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  fireAtLabel, nextFireAt, offsetLabel, toScheduledEntries, triggerRepeatLabel,
} from '../../src/core/notifications/scheduledList.ts';
import {
  activityTitle, dayTitle, monthGrid, monthTitle, shiftMonth,
} from '../../src/components/activityCalendarFormat.ts';
import {
  customRangeDays, durationText, rangeTitle, todayLines, totalTiles,
} from '../../src/modules/reports/moduleReportFormat.ts';

// Cumartesi 12 Aralık 2026, 09:30 (yerel)
const NOW = new Date(2026, 11, 12, 9, 30, 0, 0);

test('nextFireAt: date', () => {
  const at = new Date(2026, 11, 13, 7, 0).getTime();
  assert.equal(nextFireAt({ type: 'date', value: at }, NOW).getTime(), at);
});

test('nextFireAt: daily geçmiş saat yarına kayar', () => {
  const d = nextFireAt({ type: 'daily', hour: 8, minute: 0 }, NOW);
  assert.equal(d.getDate(), 13);
  assert.equal(d.getHours(), 8);
  const later = nextFireAt({ type: 'daily', hour: 21, minute: 15 }, NOW);
  assert.equal(later.getDate(), 12);
});

test('nextFireAt: weekly (1 = Pazar)', () => {
  // Pazartesi = 2 → 14 Aralık
  const d = nextFireAt({ type: 'weekly', weekday: 2, hour: 9, minute: 0 }, NOW);
  assert.equal(d.getDate(), 14);
  assert.equal(d.getDay(), 1);
  // Cumartesi = 7, saat geçmiş → bir hafta sonra
  const sat = nextFireAt({ type: 'weekly', weekday: 7, hour: 9, minute: 0 }, NOW);
  assert.equal(sat.getDate(), 19);
});

test('nextFireAt: monthly ay sonu atlar', () => {
  const d = nextFireAt({ type: 'monthly', day: 31, hour: 9, minute: 0 }, NOW);
  assert.equal(d.getMonth(), 11);
  assert.equal(d.getDate(), 31);
  const feb = nextFireAt({ type: 'monthly', day: 30, hour: 9, minute: 0 }, new Date(2027, 0, 31, 10));
  assert.equal(feb.getMonth(), 2); // Şubat'ta 30 yok → Mart
});

test('triggerRepeatLabel', () => {
  assert.equal(triggerRepeatLabel({ type: 'daily', hour: 9, minute: 5 }), 'Her gün 09:05');
  assert.equal(triggerRepeatLabel({ type: 'weekly', weekday: 2, hour: 20, minute: 0 }), 'Her Pazartesi 20:00');
  assert.equal(triggerRepeatLabel({ type: 'monthly', day: 3, hour: 8, minute: 0 }), 'Her ayın 3. günü 08:00');
  assert.equal(triggerRepeatLabel({ type: 'date', value: 1 }), null);
});

test('toScheduledEntries: bizim olmayanları atar, sıralar', () => {
  const t1 = new Date(2026, 11, 12, 21, 0).getTime();
  const t2 = new Date(2026, 11, 12, 12, 0).getTime();
  const list = [
    { identifier: 'a', content: { title: 'Akşam', data: { kind: 'reminder', reminderId: 5, offsetMin: 30 } }, trigger: { type: 'date', value: t1 } },
    { identifier: 'b', content: { title: 'Görev', data: { kind: 'task', taskId: 9 } }, trigger: { type: 'date', value: t2 } },
    { identifier: 'c', content: { title: 'Sayaç', data: { kind: 'liveTimer' } }, trigger: null },
    { identifier: 'd', content: { title: 'Canlı görev', data: { kind: 'task', taskId: 9, live: true } }, trigger: null },
    { identifier: 'e', content: { title: 'Takip', data: { kind: 'tracker', trackerId: 3, repeat: true } }, trigger: { type: 'daily', hour: 10, minute: 0 } },
  ];
  const out = toScheduledEntries(list, NOW);
  assert.deepEqual(out.map((e) => e.id), ['e', 'b', 'a']);
  const a = out.find((e) => e.id === 'a');
  assert.equal(a.sourceId, 5);
  assert.equal(a.offsetMin, 30);
  const e = out.find((x) => x.id === 'e');
  assert.equal(e.trackerRepeat, true);
  assert.equal(e.sourceId, 3);
  assert.equal(e.triggerRepeat, 'Her gün 10:00');
});

test('fireAtLabel / offsetLabel', () => {
  assert.equal(fireAtLabel(new Date(2026, 11, 12, 21, 0), NOW), 'Bugün 21:00');
  assert.equal(fireAtLabel(new Date(2026, 11, 13, 7, 30), NOW), 'Yarın 07:30');
  assert.equal(fireAtLabel(new Date(2026, 11, 14, 9, 0), NOW), '14 Ara Pzt 09:00');
  assert.equal(fireAtLabel(null, NOW), 'Zamanı bilinmiyor');
  assert.equal(offsetLabel(30), '30 dk önce uyarı');
  assert.equal(offsetLabel(1440), '1 gün önce uyarı');
});

test('monthGrid: Pazartesi başlangıçlı', () => {
  const g = monthGrid('2026-12'); // 1 Aralık 2026 Salı
  assert.equal(g[0][0], null);
  assert.equal(g[0][1], '2026-12-01');
  assert.ok(g.every((w) => w.length === 7));
  assert.equal(g.flat().filter(Boolean).length, 31);
  const feb = monthGrid('2027-02'); // 1 Şubat 2027 Pazartesi
  assert.equal(feb[0][0], '2027-02-01');
  assert.equal(feb.length, 4);
});

test('shiftMonth / monthTitle / dayTitle', () => {
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2026-01', -1), '2025-12');
  assert.equal(shiftMonth('2026-05', -17), '2024-12');
  assert.equal(monthTitle('2026-12'), 'Aralık 2026');
  assert.equal(dayTitle('2026-12-12'), '12 Aralık Cumartesi');
});

test('activityTitle', () => {
  assert.equal(activityTitle({ kind: 'feeding', subtype: 'bottle_formula' }), 'Biberon (mama)');
  assert.equal(activityTitle({ kind: 'sleep', subtype: 'night' }), 'Gece uykusu');
  assert.equal(activityTitle({ kind: 'diaper', subtype: 'kaka' }), 'Bez · kaka');
});

test('todayLines: örnek cümleler', () => {
  assert.equal(
    todayLines('sleep', { session_count: 3, total_sec: 40800, night_sec: 30000, nap_sec: 10800, wake_count: 1 }).headline,
    'Bugün toplam 11 sa 20 dk uyundu',
  );
  assert.equal(
    todayLines('feeding', { count: 6, bottle_ml: 320, breast_sec: 2700 }).headline,
    'Bugün 320 ml biberon, 45 dk emzirme',
  );
  assert.equal(todayLines('diaper', { count: 5, wet_count: 3, dirty_count: 2 }).headline, 'Bugün 5 bez değiştirildi');
  assert.equal(todayLines('diaper', { count: 0 }).headline, 'Bugün henüz bez kaydı yok');
});

test('totalTiles / durationText / rangeTitle / customRangeDays', () => {
  assert.equal(totalTiles('diaper', { count: 7, wet_count: 4, dirty_count: 3, dry_count: 0, avg_per_day: 1 }, 7).length, 4);
  assert.equal(durationText(0), '0 dk');
  assert.equal(durationText(3600), '1 sa');
  assert.equal(rangeTitle('2026-12-12', '2026-12-12'), '12 Ara 2026');
  assert.equal(rangeTitle('2026-12-06', '2026-12-12'), '6 Ara – 12 Ara 2026');
  assert.equal(rangeTitle('2025-12-20', '2026-01-02'), '20 Ara 2025 – 2 Oca 2026');
  assert.equal(customRangeDays('2026-12-01', '2026-12-01'), 1);
  assert.equal(customRangeDays('2026-12-10', '2026-12-01'), null);
  assert.equal(customRangeDays(null, '2026-12-01'), null);
});
