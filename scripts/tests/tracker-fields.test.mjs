/**
 * `src/modules/trackers/trackerFields.ts` doğrulaması.
 *
 *     node scripts/tests/tracker-fields.test.mjs
 *
 * Modül saf (React'siz, yalnızca silinebilir tip sözdizimi); Node 22+ onu
 * doğrudan içe aktarabiliyor.
 */
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  FIELD_TYPE_CHOICES,
  cleanFields,
  draftToValues,
  emptyEntryDraft,
  entryLines,
  entryToDraft,
  formatFieldValue,
  joinDateTime,
  localToIso,
  newFieldDraft,
  newFieldKey,
  parseNumberInput,
  recordedAtLabel,
  splitDateTime,
} from '../../src/modules/trackers/trackerFields.ts';

const FIELDS = [
  { key: 'a', type: 'number', label: 'Sayı', unit: 'adet' },
  { key: 'b', type: 'text', label: 'Metin' },
  { key: 'c', type: 'single', label: 'Tek', options: ['Bir', 'İki'] },
  { key: 'd', type: 'multi', label: 'Çok', options: ['X', 'Y', 'Z'] },
  { key: 'e', type: 'datetime', label: 'Zaman' },
];

test('beş alan türü sunulur', () => {
  assert.deepEqual(FIELD_TYPE_CHOICES.map((c) => c.label),
    ['Tarih & Saat', 'Metin', 'Çoktan Seçmeli', 'Çoklu Seçim', 'Sayı']);
});

test('anahtar sunucu biçiminde ve benzersiz', () => {
  let i = 0;
  const seq = [0.5, 0.5, 0.25];
  const key = newFieldKey(['f' + Math.floor(0.5 * 36 ** 6).toString(36).padStart(6, '0')], () => seq[i++]);
  assert.match(key, /^[a-z0-9_-]{1,24}$/);
  assert.equal(i, 3);
});

test('seçmeli taslak iki boş seçenekle açılır', () => {
  assert.deepEqual(newFieldDraft('multi').options, ['', '']);
  assert.deepEqual(newFieldDraft('text').options, []);
});

test('cleanFields boşlukları kırpar, boş seçenekleri atar, türe ait olmayanı bırakır', () => {
  const r = cleanFields([
    { key: 'a', type: 'number', label: ' Sayı ', options: [], unit: ' adet ' },
    { key: 'c', type: 'single', label: 'Tek', options: ['Bir', '', ' İki '], unit: 'x' },
    { key: 'b', type: 'text', label: 'Metin', options: ['x'], unit: 'y' },
  ]);
  assert.equal(r.error, null);
  assert.deepEqual(r.fields, [
    { key: 'a', type: 'number', label: 'Sayı', unit: 'adet' },
    { key: 'c', type: 'single', label: 'Tek', options: ['Bir', 'İki'] },
    { key: 'b', type: 'text', label: 'Metin' },
  ]);
});

test('cleanFields hataları: ad yok, tek seçenek, yinelenen seçenek', () => {
  assert.match(cleanFields([{ key: 'a', type: 'text', label: ' ', options: [], unit: '' }]).error, /1\. veri alanına bir ad ver/);
  assert.match(cleanFields([{ key: 'a', type: 'multi', label: 'M', options: ['x', ''], unit: '' }]).error, /en az 2 seçenek/);
  assert.match(cleanFields([{ key: 'a', type: 'single', label: 'S', options: ['Aa', 'aa'], unit: '' }]).error, /iki kez/);
});

test('sayı girdisi virgül ve noktayı kabul eder', () => {
  assert.equal(parseNumberInput('12,5'), 12.5);
  assert.equal(parseNumberInput(' 7 '), 7);
  assert.equal(parseNumberInput(''), null);
  assert.ok(Number.isNaN(parseNumberInput('12a')));
});

test('draftToValues boşları atar, seçimleri tanım sırasına koyar', () => {
  const draft = { ...emptyEntryDraft(FIELDS), a: '3,25', d: ['Z', 'X'], e: '2026-12-11T09:30', b: '  ' };
  const r = draftToValues(FIELDS, draft);
  assert.equal(r.error, null);
  assert.deepEqual(r.values, { a: 3.25, d: ['X', 'Z'], e: '2026-12-11T09:30' });
});

test('draftToValues geçersiz sayıda alan adıyla hata verir', () => {
  assert.match(draftToValues(FIELDS, { a: 'abc' }).error, /^Sayı: geçerli bir sayı/);
});

test('entryToDraft kaldırılmış seçeneği bırakmaz, sayıyı virgülle yazar', () => {
  const d = entryToDraft(FIELDS, { values: { a: 1.5, c: 'Üç', d: ['Y', 'W'] } });
  assert.equal(d.a, '1,5');
  assert.equal(d.c, '');
  assert.deepEqual(d.d, ['Y']);
});

test('gösterim: birim, tarih, çoklu seçim; kaldırılan alan gizlenir', () => {
  assert.equal(formatFieldValue(FIELDS[0], 12.5), '12,5 adet');
  assert.equal(formatFieldValue(FIELDS[4], '2026-12-11T09:30'), '11 Aralık 2026 · 09:30');
  const lines = entryLines(FIELDS, { values: { d: ['X', 'Y'], zz: 'eski', b: 'not' } });
  assert.deepEqual(lines.map((l) => `${l.label}=${l.text}`), ['Metin=not', 'Çok=X, Y']);
});

test('tarih-saat parçalama ve birleştirme', () => {
  assert.deepEqual(splitDateTime('2026-12-11T09:30'), { date: '2026-12-11', time: '09:30' });
  assert.deepEqual(splitDateTime(''), { date: null, time: null });
  assert.equal(joinDateTime('2026-12-11', null), '2026-12-11T00:00');
  assert.equal(joinDateTime(null, '10:00'), '');
});

test('kayıt zamanı etiketi ve yerel → ISO', () => {
  const now = new Date(2026, 11, 11, 15, 0);
  assert.equal(recordedAtLabel(new Date(2026, 11, 11, 9, 5).toISOString(), now), 'Bugün · 09:05');
  assert.equal(recordedAtLabel(new Date(2026, 11, 10, 22, 0).toISOString(), now), 'Dün · 22:00');
  assert.equal(recordedAtLabel(new Date(2026, 0, 3, 8, 0).toISOString(), now), '3 Ocak 2026 · 08:00');
  assert.equal(localToIso('2026-12-11', '09:30'), new Date(2026, 11, 11, 9, 30).toISOString());
  assert.equal(localToIso('bozuk', '09:30'), null);
});
