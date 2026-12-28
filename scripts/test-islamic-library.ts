import assert from 'node:assert/strict';
import { ADHKAR_CATALOG, DUAS_CATALOG } from '../src/lib/adhkarDuasCatalog';
import { ADHKAR_LIST, DUAS_LIST, QURAN_SURAHS, SMART_DHIKR_POOL } from '../src/lib/islamicData';
import {
  AUTHENTIC_HADITH_COLLECTION,
  getIslandRotatingPool,
  getIslamicLibraryItems,
  ISLAMIC_CATEGORY_LABELS_AR,
  ISLAND_ROTATION_INTERVAL_MS,
  pickNextNonRepeatingIndex,
  QURAN_VERSES_COLLECTION,
} from '../src/lib/islamicLibrary';

// 1. Existing collections preserved intact
assert.equal(QURAN_SURAHS.length, 6, 'All 6 built-in Surahs preserved');
assert.equal(ADHKAR_LIST.length, 8, 'All 8 legacy morning/evening Adhkar preserved');
assert.equal(DUAS_LIST.length, 5, 'All 5 legacy Duas preserved');
assert.equal(SMART_DHIKR_POOL.length, 6, 'Legacy SMART_DHIKR_POOL preserved');

// 2. Expanded catalogs preserve all original IDs & add new verified entries
const adhkarIds = new Set(ADHKAR_CATALOG.map((a) => a.id));
assert.equal(adhkarIds.size, ADHKAR_CATALOG.length, 'Unique Adhkar IDs');
for (const orig of ['m1', 'm2', 'm3', 'e1', 'e2', 'ap1', 'ap2', 'ap3', 'ap4', 'sl1', 'wk1', 'hs1', 'ms1', 'dy1', 'gn1', 'is1', 'ts1', 'sw1', 'tr1', 'pr1']) {
  assert.ok(adhkarIds.has(orig), `Original Adhkar ${orig} must be preserved`);
}
assert.ok(ADHKAR_CATALOG.length >= 36, `Expected expanded Adhkar catalog (>=36), got ${ADHKAR_CATALOG.length}`);

const duaIds = new Set(DUAS_CATALOG.map((d) => d.id));
assert.equal(duaIds.size, DUAS_CATALOG.length, 'Unique Dua IDs');
for (const orig of ['dq1', 'dq2', 'dq3', 'dq4', 'dp1', 'dp2', 'dp3', 'dp4', 'dp5', 'dp6', 'dp7', 'dp8']) {
  assert.ok(duaIds.has(orig), `Original Dua ${orig} must be preserved`);
}
assert.ok(DUAS_CATALOG.length >= 30, `Expected expanded Dua catalog (>=30), got ${DUAS_CATALOG.length}`);

// 3. Every requested Quranic Dua is present with Surah & verse reference
const requiredFragments = [
  'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً',
  'رَبِّ اشْرَحْ لِي صَدْرِي',
  'رَبَّنَا لَا تُزِغْ قُلُوبَنَا',
  'رَّبِّ زِدْنِي عِلْمًا',
  'رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا',
];
for (const frag of requiredFragments) {
  const match = DUAS_CATALOG.find((d) => d.sourceType === 'quranic' && d.arabic.includes(frag));
  assert.ok(match, `Missing required Quranic dua containing: ${frag}`);
  assert.ok(match.referenceAr.includes(':') && match.referenceEn.includes(':'), `Surah & verse required on ${match.id}`);
}

// 4. Every Quranic verse has Surah name + verse number, every Hadith has source + grading
for (const v of QURAN_VERSES_COLLECTION) {
  assert.ok(v.surahAr && v.surahEn && v.ayahNumber.includes(':'), `Incomplete verse reference: ${v.id}`);
  assert.ok(v.arabic.length > 0 && v.referenceAr.includes('سورة'), `Invalid verse wording/source: ${v.id}`);
}
for (const h of AUTHENTIC_HADITH_COLLECTION) {
  assert.ok(h.sourceAr && h.sourceEn && h.gradingAr && h.gradingEn, `Incomplete Hadith source/grading: ${h.id}`);
}

// 5. Unified library integrity
const lib = getIslamicLibraryItems();
const libIds = new Set(lib.map((x) => x.id));
assert.equal(libIds.size, lib.length, 'Unique library IDs');
const counts = {
  verse: lib.filter((i) => i.category === 'verse').length,
  quranic_dua: lib.filter((i) => i.category === 'quranic_dua').length,
  dhikr: lib.filter((i) => i.category === 'dhikr').length,
  hadith: lib.filter((i) => i.category === 'hadith').length,
  prophetic_dua: lib.filter((i) => i.category === 'prophetic_dua').length,
};
for (const [k, v] of Object.entries(counts)) {
  assert.ok(v >= 10, `Category ${k} should have rich verified content (>=10), got ${v}`);
}

// 6. Arabic labels & Dynamic Island rotation rules
assert.deepEqual(ISLAMIC_CATEGORY_LABELS_AR, {
  verse: 'آية قرآنية',
  quranic_dua: 'دعاء قرآني',
  dhikr: 'ذكر',
  hadith: 'حديث شريف',
  prophetic_dua: 'دعاء مأثور',
});
assert.ok(ISLAND_ROTATION_INTERVAL_MS >= 15_000 && ISLAND_ROTATION_INTERVAL_MS <= 25_000, 'Interval must be 15-25s');

const pool = getIslandRotatingPool();
assert.ok(pool.length >= 40, `Expected diverse rotating pool, got ${pool.length}`);
for (const item of pool) {
  assert.ok(item.arabic.length <= 135, `Item too long for compact Island: ${item.id} (${item.arabic.length})`);
  assert.ok(item.referenceAr.length > 0, `Missing Arabic reference for ${item.id}`);
}
// First 5 interleaved items cover all 5 distinct categories
assert.equal(new Set(pool.slice(0, 5).map((i) => i.category)).size, 5, 'First 5 rotating items cover all 5 categories');

// Non-repeating index guarantee across edge cases
for (let curr = 0; curr < pool.length; curr++) {
  for (const r of [0, 0.25, 0.5, 0.99999]) {
    const next = pickNextNonRepeatingIndex(curr, pool.length, r);
    assert.notEqual(next, curr, `pickNextNonRepeatingIndex repeated index ${curr}`);
    assert.ok(next >= 0 && next < pool.length, 'Index out of bounds');
  }
}

console.log('PASS  Islamic Library & Dynamic Island Verification');
console.log(JSON.stringify({
  totalLibraryItems: lib.length,
  counts,
  adhkarCatalogCount: ADHKAR_CATALOG.length,
  duasCatalogCount: DUAS_CATALOG.length,
  islandPoolCount: pool.length,
  islandIntervalMs: ISLAND_ROTATION_INTERVAL_MS,
  legacyPreserved: { surahs: QURAN_SURAHS.length, adhkarList: ADHKAR_LIST.length, duasList: DUAS_LIST.length },
}, null, 2));
