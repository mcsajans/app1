/**
 * `src/modules/trackers/iconCatalog.ts` doğrulaması.
 *
 *     node scripts/tests/tracker-icons.test.mjs
 *
 * Gerçek kütüphane ad listesiyle (Material Design Icons glif haritası)
 * çalışır: önerilen ikonların hepsi kütüphanede olmalı, sağlık çağrışımlı
 * hiçbir ikon aramada çıkmamalı.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';

import {
  DEFAULT_TRACKER_GLYPH,
  LEGACY_TRACKER_ICONS,
  SUGGESTED_GLYPHS,
  isAllowedGlyph,
  normalizeQuery,
  searchGlyphs,
  trackerGlyph,
} from '../../src/modules/trackers/iconCatalog.ts';

const require = createRequire(import.meta.url);
const mapPath = require.resolve(
  '@react-native-vector-icons/material-design-icons/glyphmaps/MaterialDesignIcons.json',
);
const ALL = Object.keys(JSON.parse(readFileSync(mapPath, 'utf8'))).sort();
const known = (n) => ALL.includes(n);

test('kütüphane yükleniyor', () => {
  assert.ok(ALL.length > 7000, `beklenen ~7400 ikon, gelen ${ALL.length}`);
});

test('önerilen ve eski ikonların hepsi kütüphanede ve izinli', () => {
  for (const g of [...SUGGESTED_GLYPHS, ...Object.values(LEGACY_TRACKER_ICONS), DEFAULT_TRACKER_GLYPH]) {
    assert.ok(known(g), `kütüphanede yok: ${g}`);
    assert.ok(isAllowedGlyph(g), `engellenmiş: ${g}`);
  }
  assert.equal(new Set(SUGGESTED_GLYPHS).size, SUGGESTED_GLYPHS.length, 'öneride tekrar var');
});

test('sağlık ikonları engelleniyor, masum benzerleri değil', () => {
  for (const g of ['needle', 'pill', 'pill-multiple', 'hospital-box-outline', 'medical-bag',
    'stethoscope', 'thermometer', 'bandage', 'virus-outline', 'heart-pulse', 'emoticon-sick-outline',
    'mother-nurse', 'ambulance', 'eyedropper']) {
    assert.equal(isAllowedGlyph(g), false, g);
  }
  for (const g of ['star-outline', 'spotlight', 'teddy-bear', 'heart-outline', 'tooth-outline', 'cat']) {
    assert.equal(isAllowedGlyph(g), true, g);
  }
});

test('hiçbir arama engelli ikon döndürmez', () => {
  for (const q of ['medical', 'pill', 'needle', 'hospital', 'aşı', 'ilaç', 'doktor', 'heart', 'kalp', 'a']) {
    for (const g of searchGlyphs(ALL, q, 5000)) assert.ok(isAllowedGlyph(g), `${q} → ${g}`);
  }
  assert.deepEqual(searchGlyphs(ALL, 'stethoscope'), []);
});

test('Türkçe ve İngilizce arama', () => {
  assert.ok(searchGlyphs(ALL, 'kalp').some((g) => g.startsWith('heart')));
  assert.ok(searchGlyphs(ALL, 'KALP').some((g) => g.startsWith('heart')), 'büyük harf');
  assert.ok(searchGlyphs(ALL, 'oyuncak').includes('teddy-bear'));
  assert.ok(searchGlyphs(ALL, 'ayıcık').includes('teddy-bear'), 'Türkçe karakter');
  assert.ok(searchGlyphs(ALL, 'kal').some((g) => g.startsWith('heart')), 'önek: kal → kalp');
  assert.ok(searchGlyphs(ALL, 'car')[0].startsWith('car'), 'baş eşleşmesi önce');
  assert.deepEqual(searchGlyphs(ALL, ''), SUGGESTED_GLYPHS.filter(known), 'boş → öneriler');
  assert.deepEqual(searchGlyphs(ALL, 'zzqqxx'), []);
  assert.equal(normalizeQuery('  Çiçek ŞIĞ  '), 'cicek sig');
});

test('saklanan değer → çizilecek ad', () => {
  assert.equal(trackerGlyph('book'), 'book-open-page-variant-outline', 'eski anahtar');
  assert.equal(trackerGlyph('star'), 'star-outline', 'eski anahtar önce çevrilir');
  assert.equal(trackerGlyph('teddy-bear', known), 'teddy-bear');
  assert.equal(trackerGlyph(null), DEFAULT_TRACKER_GLYPH);
  assert.equal(trackerGlyph('pill'), DEFAULT_TRACKER_GLYPH, 'engelli');
  assert.equal(trackerGlyph('yok-boyle-bir-ikon', known), DEFAULT_TRACKER_GLYPH, 'kütüphanede yok');
  assert.equal(trackerGlyph('Bad Name!'), DEFAULT_TRACKER_GLYPH, 'biçim');
});
