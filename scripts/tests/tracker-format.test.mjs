/**
 * `src/modules/trackers/trackerFormat.ts` doğrulaması.
 *
 *     node scripts/tests/tracker-format.test.mjs
 *
 * Modül saf (React'siz, yalnızca silinebilir tip sözdizimi), Node 22+ onu
 * doğrudan içe aktarabiliyor (bkz. manual-window.test.mjs).
 */
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  absoluteDateLabel,
  dayDiff,
  defaultRepeat,
  draftToInputs,
  effectiveOffsets,
  groupItems,
  isItemOverdue,
  itemDateLabel,
  itemNotifyInstant,
  nextDraftDate,
  normalizeTime,
  notificationBody,
  offsetsLabel,
  progressLabel,
  progressRatio,
  reminderSummary,
  repeatLabel,
  sanitizeRepeat,
  validateDraft,
} from '../../src/modules/trackers/trackerFormat.ts';

const NOW = new Date(2026, 11, 11, 12, 0, 0); // 11 Aralık 2026 Cuma, 12:00 yerel

const item = (id, planned_date, planned_time = null, status = 'pending') => ({
  id, planned_date, planned_time, status,
});

test('normalizeTime saniyeyi kırpar, geçersizi eler', () => {
  assert.equal(normalizeTime('09:30:00'), '09:30');
  assert.equal(normalizeTime('9:30'), null);
  assert.equal(normalizeTime(null), null);
});

test('saatsiz öğe gün bitene kadar gecikmiş sayılmaz', () => {
  assert.equal(isItemOverdue(item(1, '2026-12-11'), NOW), false);
  assert.equal(isItemOverdue(item(1, '2026-12-10'), NOW), true);
});

test('saatli öğe saati geçince gecikir; kapanan öğe gecikmez', () => {
  assert.equal(isItemOverdue(item(1, '2026-12-11', '11:00'), NOW), true);
  assert.equal(isItemOverdue(item(1, '2026-12-11', '13:00'), NOW), false);
  assert.equal(isItemOverdue(item(1, '2026-12-01', null, 'done'), NOW), false);
  assert.equal(isItemOverdue(item(1, '2026-12-01', null, 'skipped'), NOW), false);
});

test('groupItems üç grubu doğru sıralar', () => {
  const g = groupItems([
    item(1, '2026-12-20'),
    item(2, '2026-12-05'),
    item(3, '2026-12-01'),
    item(4, '2026-12-12', '08:00'),
    item(5, '2026-12-03', null, 'done'),
    item(6, '2026-12-09', null, 'skipped'),
    item(7, '2026-12-11', '10:00'),
  ], NOW);
  assert.deepEqual(g.overdue.map((i) => i.id), [3, 2, 7]);
  assert.deepEqual(g.upcoming.map((i) => i.id), [4, 1]);
  assert.deepEqual(g.closed.map((i) => i.id), [6, 5]);
});

test('itemDateLabel göreli günleri ve saati yazar', () => {
  assert.equal(itemDateLabel(item(1, '2026-12-11'), NOW), 'Bugün');
  assert.equal(itemDateLabel(item(1, '2026-12-12', '14:30'), NOW), 'Yarın · 14:30');
  assert.equal(itemDateLabel(item(1, '2026-12-10'), NOW), 'Dün');
  assert.equal(itemDateLabel(item(1, '2026-12-25'), NOW), '25 Aralık Cuma');
  assert.equal(absoluteDateLabel('2027-01-04', NOW), '4 Ocak 2027 Pazartesi');
});

test('bildirim gövdesi göreli değil mutlak tarih kullanır', () => {
  assert.equal(notificationBody(item(1, '2026-12-12', '09:15'), NOW), '12 Aralık Cumartesi · 09:15');
  assert.equal(notificationBody(item(1, '2026-12-12'), NOW), '12 Aralık Cumartesi');
});

test('saatsiz öğenin bildirimi 09:00 yerel', () => {
  const at = itemNotifyInstant(item(1, '2026-12-12'));
  assert.equal(at.getHours(), 9);
  assert.equal(at.getMinutes(), 0);
  assert.equal(at.getDate(), 12);
});

test('dayDiff yaz saati geçişinde de tam gün sayar', () => {
  assert.equal(dayDiff('2026-03-28', '2026-03-30'), 2);
  assert.equal(dayDiff('2026-12-11', '2026-12-10'), -1);
});

test('effectiveOffsets: öğe → takip sistemi → varsayılan; boş dizi devralınmaz', () => {
  assert.deepEqual(effectiveOffsets([10080], [0]), [10080]);
  assert.deepEqual(effectiveOffsets(null, [0]), [0]);
  assert.deepEqual(effectiveOffsets(null, null), [0, 1440]);
  assert.deepEqual(effectiveOffsets([], [0]), []);
});

test('offsetsLabel ve ilerleme', () => {
  assert.equal(offsetsLabel([0, 1440]), '1 gün önce, Aynı gün');
  assert.equal(offsetsLabel([]), 'Hatırlatma yok');
  assert.equal(progressLabel(3, 8), '3/8');
  assert.equal(progressLabel(0, 0), null);
  assert.equal(progressRatio(9, 8), 1);
  assert.equal(progressRatio(0, 0), 0);
});

test('taslak: doğrulama, sonraki tarih ve dönüşüm', () => {
  assert.equal(validateDraft('  ', []), 'Takip sistemine bir ad ver.');
  assert.equal(validateDraft('Kreş', []), null);
  assert.match(validateDraft('Kreş', [{ key: 'a', title: 'İlk gün', date: '', time: null }]), /tarih/);

  const rows = [
    { key: 'a', title: ' İlk adım ', date: '2026-12-20', time: '10:00' },
    { key: 'b', title: '   ', date: '2026-12-21', time: null },
  ];
  assert.equal(nextDraftDate(rows, '2026-12-11'), '2026-12-21');
  assert.equal(nextDraftDate([], '2026-12-11'), '2026-12-11');

  const inputs = draftToInputs(rows);
  assert.equal(inputs.length, 1);
  assert.equal(inputs[0].title, 'İlk adım');
  assert.equal(inputs[0].planned_time, '10:00');
  assert.match(inputs[0].sync_uuid, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test('alan hataları öğe numarasıyla tek satıra iner', async () => {
  const { describeFieldErrors } = await import('../../src/modules/trackers/trackerFormat.ts');
  assert.equal(describeFieldErrors({ 'items.1.planned_date': 'Geçersiz tarih' }), '2. öğe: Geçersiz tarih');
  assert.equal(describeFieldErrors({ color: 'Geçersiz renk' }), 'Geçersiz renk');
  assert.equal(describeFieldErrors({}), null);
  assert.equal(describeFieldErrors(undefined), null);
});

test('hatırlatma seçenekleri: 2 gün ve 1 ay önce etiketlenir', () => {
  assert.equal(offsetsLabel([0, 2880, 43200]), '1 ay önce, 2 gün önce, Aynı gün');
});

test('repeatLabel üç sıklığı da okunur yazar', () => {
  assert.equal(repeatLabel({ freq: 'daily', time: '20:00' }), 'Her gün 20:00');
  assert.equal(repeatLabel({ freq: 'weekly', time: '09:00', weekday: 1 }), 'Her hafta Pazartesi 09:00');
  assert.equal(repeatLabel({ freq: 'weekly', time: '09:00', weekday: 0 }), 'Her hafta Pazar 09:00');
  assert.equal(repeatLabel({ freq: 'monthly', time: '08:30', day: 15 }), 'Her ayın 15. günü 08:30');
  assert.equal(repeatLabel(null), null);
});

test('sanitizeRepeat bozuk ya da aralık dışı değeri eler', () => {
  assert.deepEqual(sanitizeRepeat({ freq: 'daily', time: '07:30:00' }), { freq: 'daily', time: '07:30' });
  assert.equal(sanitizeRepeat({ freq: 'monthly', time: '09:00', day: 31 }), null);
  assert.equal(sanitizeRepeat({ freq: 'weekly', time: '09:00' }), null);
  assert.equal(sanitizeRepeat({ freq: 'yearly', time: '09:00' }), null);
  assert.equal(sanitizeRepeat(undefined), null);
});

test('defaultRepeat bugünden doldurur, saati korur, ayın gününü 28 ile sınırlar', () => {
  assert.deepEqual(defaultRepeat('weekly', null, NOW), { freq: 'weekly', time: '09:00', weekday: 5 });
  assert.deepEqual(defaultRepeat('monthly', { freq: 'daily', time: '21:00' }, NOW),
    { freq: 'monthly', time: '21:00', day: 11 });
  assert.equal(defaultRepeat('monthly', null, new Date(2026, 0, 31)).day, 28);
  assert.deepEqual(defaultRepeat('daily', { freq: 'weekly', time: '10:00', weekday: 2 }, NOW),
    { freq: 'daily', time: '10:00' });
});

test('reminderSummary tekrar ve öğe uyarılarını birleştirir', () => {
  assert.equal(reminderSummary({ freq: 'daily', time: '20:00' }, [0]), 'Her gün 20:00 · Aynı gün');
  assert.equal(reminderSummary({ freq: 'daily', time: '20:00' }, []), 'Her gün 20:00');
  assert.equal(reminderSummary(null, []), 'Hatırlatma yok');
});
