import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  calculateDailyPrayerBundle,
  calculateNextDayFajr,
  formatCountdown,
  formatHijriDate,
  formatPrayerTime,
  getNextPrayer,
} from '../src/lib/prayerTimes';
import {
  ADHAN_ARRIVAL_WINDOW_MS,
  ADHAN_MISSED_WINDOW_MS,
  evaluateAdhanTick,
  hasPrayerFired,
  markPrayerFired,
  pruneFiredLedger,
  type FiredLedger,
} from '../src/lib/adhanScheduler';
import type { AdhanPrayerToggles } from '../src/types/redora';
import {
  BUILTIN_ADHAN_VOICES,
  DEFAULT_FAJR_ADHAN_ID,
  DEFAULT_REAL_ADHAN_ID,
  isRealAdhanVoice,
} from '../src/lib/adhanCatalog';

const ALL_ON: AdhanPrayerToggles = {
  Fajr: true,
  Dhuhr: true,
  Asr: true,
  Maghrib: true,
  Isha: true,
};

const results: Array<{ name: string; detail: string }> = [];

function check(name: string, fn: () => string) {
  const detail = fn();
  results.push({ name, detail });
  console.log(`PASS  ${name} — ${detail}`);
}

// 1. Cairo winter (standard time UTC+2)
check('Cairo winter (Egyptian, Africa/Cairo)', () => {
  const d = new Date('2026-12-28T10:00:00Z');
  const b = calculateDailyPrayerBundle(d, 30.0444, 31.2357, 'Egyptian', {
    timezone: 'Africa/Cairo',
    asrMethod: 'Shafi',
  });
  assert.equal(b.dateKey, '2026-12-28');
  assert.equal(b.timezone, 'Africa/Cairo');
  assert.equal(b.prayers.length, 5);
  for (let i = 1; i < b.prayers.length; i++) {
    assert.ok(b.prayers[i].timestampMs > b.prayers[i - 1].timestampMs, 'Strict ascending order');
  }
  assert.ok(b.sunrise.timestampMs > b.prayers[0].timestampMs && b.sunrise.timestampMs < b.prayers[1].timestampMs);
  return `Fajr=${b.prayers[0].time24}, Sunrise=${b.sunrise.time24}, Dhuhr=${b.prayers[1].time24}, Asr=${b.prayers[2].time24}, Maghrib=${b.prayers[3].time24}, Isha=${b.prayers[4].time24}`;
});

// 2. Cairo summer DST (UTC+3 automatically via IANA timezone)
check('Cairo summer DST (Egyptian, Africa/Cairo)', () => {
  const d = new Date('2026-07-15T10:00:00Z');
  const b = calculateDailyPrayerBundle(d, 30.0444, 31.2357, 'Egyptian', {
    timezone: 'Africa/Cairo',
    asrMethod: 'Shafi',
  });
  const dhuhrHour = Number(b.prayers[1].time24.split(':')[0]);
  assert.equal(dhuhrHour, 13, 'Cairo summer DST Dhuhr should be around 13:02 local');
  assert.equal(b.prayers[0].time24, '04:21', 'Cairo summer Fajr should match true Egyptian Survey 04:21');
  assert.equal(b.prayers[4].time24, '21:29', 'Cairo summer Isha should match true Egyptian Survey 21:29');
  return `Fajr=${b.prayers[0].time24}, Sunrise=${b.sunrise.time24}, Dhuhr=${b.prayers[1].time24}, Asr=${b.prayers[2].time24}, Maghrib=${b.prayers[3].time24}, Isha=${b.prayers[4].time24}`;
});

// 3. Mecca (Umm al-Qura, Asia/Riyadh)
check('Mecca winter (UmmAlQura, Asia/Riyadh)', () => {
  const d = new Date('2026-12-28T10:00:00Z');
  const b = calculateDailyPrayerBundle(d, 21.4225, 39.8262, 'UmmAlQura', {
    timezone: 'Asia/Riyadh',
  });
  const maghribMs = b.prayers[3].timestampMs;
  const ishaMs = b.prayers[4].timestampMs;
  assert.equal(Math.round((ishaMs - maghribMs) / 60000), 90, 'UmmAlQura Isha should be 90m after Maghrib');
  return `Fajr=${b.prayers[0].time24}, Sunrise=${b.sunrise.time24}, Dhuhr=${b.prayers[1].time24}, Asr=${b.prayers[2].time24}, Maghrib=${b.prayers[3].time24}, Isha=${b.prayers[4].time24}`;
});

// 4. London summer high-latitude rules
check('London summer high-latitude (MWL, Europe/London)', () => {
  const d = new Date('2026-07-15T12:00:00Z');
  const seventh = calculateDailyPrayerBundle(d, 51.5072, -0.1276, 'MWL', {
    timezone: 'Europe/London',
    highLatitudeRule: 'SeventhOfTheNight',
  });
  const middle = calculateDailyPrayerBundle(d, 51.5072, -0.1276, 'MWL', {
    timezone: 'Europe/London',
    highLatitudeRule: 'MiddleOfTheNight',
  });
  const twilight = calculateDailyPrayerBundle(d, 51.5072, -0.1276, 'MWL', {
    timezone: 'Europe/London',
    highLatitudeRule: 'TwilightAngle',
  });
  assert.ok(seventh.prayers[4].timestampMs > seventh.prayers[3].timestampMs, 'Isha strictly after Maghrib');
  assert.ok(seventh.prayers[0].timestampMs < seventh.sunrise.timestampMs, 'Fajr strictly before Sunrise');
  assert.ok(seventh.prayers[0].minutesSinceMidnight > 180, 'Fajr does not collapse to 01:06');
  return `Seventh: Fajr=${seventh.prayers[0].time24}/Isha=${seventh.prayers[4].time24}; Middle: Fajr=${middle.prayers[0].time24}/Isha=${middle.prayers[4].time24}; Twilight: Fajr=${twilight.prayers[0].time24}/Isha=${twilight.prayers[4].time24}`;
});

// 5. Hanafi vs Shafi'i Asr & per-prayer minute offsets
check('Hanafi Asr & per-prayer adjustments (+3/-2)', () => {
  const d = new Date('2026-12-28T10:00:00Z');
  const shafi = calculateDailyPrayerBundle(d, 30.0444, 31.2357, 'Egyptian', {
    timezone: 'Africa/Cairo',
    asrMethod: 'Shafi',
  });
  const hanafi = calculateDailyPrayerBundle(d, 30.0444, 31.2357, 'Egyptian', {
    timezone: 'Africa/Cairo',
    asrMethod: 'Hanafi',
  });
  const adj = calculateDailyPrayerBundle(d, 30.0444, 31.2357, 'Egyptian', {
    timezone: 'Africa/Cairo',
    asrMethod: 'Shafi',
    adjustments: { Fajr: 3, Dhuhr: -2 },
  });
  assert.ok(hanafi.prayers[2].timestampMs > shafi.prayers[2].timestampMs + 25 * 60_000);
  assert.equal(Math.round((adj.prayers[0].timestampMs - shafi.prayers[0].timestampMs) / 60_000), 3);
  assert.equal(Math.round((adj.prayers[1].timestampMs - shafi.prayers[1].timestampMs) / 60_000), -2);
  return `Shafi Asr=${shafi.prayers[2].time24}, Hanafi Asr=${hanafi.prayers[2].time24}, Adj Fajr=${adj.prayers[0].time24} (+3m), Dhuhr=${adj.prayers[1].time24} (-2m)`;
});

// 6. Exact countdown boundary math (fixes off-by-one-minute bug)
check('Exact countdown boundaries & tomorrow Fajr', () => {
  const d = new Date('2026-12-28T10:00:00Z');
  const b = calculateDailyPrayerBundle(d, 30.0444, 31.2357, 'Egyptian', { timezone: 'Africa/Cairo' });
  const nextFajr = calculateNextDayFajr(d, 30.0444, 31.2357, 'Egyptian', { timezone: 'Africa/Cairo' });
  const dhuhrMs = b.prayers[1].timestampMs;

  const oneMinBefore = getNextPrayer(b.prayers, new Date(dhuhrMs - 60_000), nextFajr, 'en', 'western');
  assert.equal(oneMinBefore.prayer.name, 'Dhuhr');
  assert.equal(oneMinBefore.countdown, '00:01:00');
  assert.equal(oneMinBefore.shortCountdown, '1m');

  const exactAtDhuhr = getNextPrayer(b.prayers, new Date(dhuhrMs), nextFajr, 'en', 'western');
  assert.equal(exactAtDhuhr.prayer.name, 'Asr');

  const afterIsha = getNextPrayer(b.prayers, new Date(b.prayers[4].timestampMs + 5_000), nextFajr, 'ar', 'arabic');
  assert.equal(afterIsha.isTomorrow, true);
  assert.equal(afterIsha.prayer.name, 'Fajr');
  assert.equal(afterIsha.prayer.timestampMs, nextFajr.timestampMs);

  const zeroCd = formatCountdown(0, 'en', 'western');
  assert.equal(zeroCd.countdown, '00:00:00');
  return `1m before Dhuhr="${oneMinBefore.countdown}" (${oneMinBefore.shortCountdown}), after Isha -> tomorrow Fajr (${afterIsha.shortCountdown})`;
});

// 7. Scheduler: arrival, duplicate prevention, DND, per-prayer toggle, missed window, rollover, pruning
check('Scheduler duplicate prevention, DND, missed window & pruning', () => {
  const d = new Date('2026-12-28T10:00:00Z');
  const b = calculateDailyPrayerBundle(d, 30.0444, 31.2357, 'Egyptian', { timezone: 'Africa/Cairo' });
  const dhuhr = b.prayers[1];
  let ledger: FiredLedger = {};

  // Trigger at exact prayer time + 5s
  const ev1 = evaluateAdhanTick({
    nowMs: dhuhr.timestampMs + 5_000,
    dateKey: b.dateKey,
    schedule: b.prayers,
    ledger,
    adhanEnabled: true,
    perPrayer: ALL_ON,
    doNotDisturb: false,
  });
  assert.equal(ev1?.kind, 'trigger');
  assert.equal(ev1?.prayer.name, 'Dhuhr');

  // Mark fired -> duplicate suppressed
  ledger = markPrayerFired(ledger, b.dateKey, 'Dhuhr', dhuhr.timestampMs + 5_000);
  assert.equal(hasPrayerFired(ledger, b.dateKey, 'Dhuhr'), true);
  const evDup = evaluateAdhanTick({
    nowMs: dhuhr.timestampMs + 10_000,
    dateKey: b.dateKey,
    schedule: b.prayers,
    ledger,
    adhanEnabled: true,
    perPrayer: ALL_ON,
    doNotDisturb: false,
  });
  assert.equal(evDup, null, 'Should not fire twice');

  // DND suppression on Asr
  const asr = b.prayers[2];
  const evDnd = evaluateAdhanTick({
    nowMs: asr.timestampMs + 2_000,
    dateKey: b.dateKey,
    schedule: b.prayers,
    ledger,
    adhanEnabled: true,
    perPrayer: ALL_ON,
    doNotDisturb: true,
  });
  assert.equal(evDnd, null, 'DND should suppress Adhan');

  // Per-prayer toggle off
  const evOff = evaluateAdhanTick({
    nowMs: asr.timestampMs + 2_000,
    dateKey: b.dateKey,
    schedule: b.prayers,
    ledger,
    adhanEnabled: true,
    perPrayer: { ...ALL_ON, Asr: false },
    doNotDisturb: false,
  });
  assert.equal(evOff, null, 'Disabled prayer should not trigger');

  // Missed window (between 90s and 20m)
  const evMissed = evaluateAdhanTick({
    nowMs: asr.timestampMs + ADHAN_ARRIVAL_WINDOW_MS + 10_000,
    dateKey: b.dateKey,
    schedule: b.prayers,
    ledger,
    adhanEnabled: true,
    perPrayer: ALL_ON,
    doNotDisturb: false,
  });
  assert.equal(evMissed?.kind, 'missed');
  assert.equal(evMissed?.prayer.name, 'Asr');

  // Beyond missed window (>20m)
  const evTooLate = evaluateAdhanTick({
    nowMs: asr.timestampMs + ADHAN_MISSED_WINDOW_MS + 1_000,
    dateKey: b.dateKey,
    schedule: b.prayers,
    ledger,
    adhanEnabled: true,
    perPrayer: ALL_ON,
    doNotDisturb: false,
  });
  assert.equal(evTooLate, null, 'Stale prayer >20m should stay quiet');

  // Midnight rollover allows next day Dhuhr
  const nextDayBundle = calculateDailyPrayerBundle(
    new Date('2026-12-29T10:00:00Z'),
    30.0444,
    31.2357,
    'Egyptian',
    { timezone: 'Africa/Cairo' }
  );
  const evNextDay = evaluateAdhanTick({
    nowMs: nextDayBundle.prayers[1].timestampMs + 5_000,
    dateKey: nextDayBundle.dateKey,
    schedule: nextDayBundle.prayers,
    ledger,
    adhanEnabled: true,
    perPrayer: ALL_ON,
    doNotDisturb: false,
  });
  assert.equal(evNextDay?.kind, 'trigger');
  assert.equal(evNextDay?.dateKey, '2026-12-29');

  // Pruning keeps max 7 days
  let bigLedger: FiredLedger = {};
  for (let i = 1; i <= 12; i++) {
    bigLedger = markPrayerFired(bigLedger, `2026-12-${String(i).padStart(2, '0')}`, 'Fajr', i);
  }
  const pruned = pruneFiredLedger(bigLedger);
  assert.equal(Object.keys(pruned).length, 7);
  assert.equal(Object.keys(pruned).sort()[0], '2026-12-06');

  return 'trigger, duplicate-block, DND, per-prayer-off, missed-window, stale-skip, rollover, 7d-prune all OK';
});

// 8. Arabic & English localization formatting
check('AR/EN prayer time & Hijri date localization', () => {
  const d = new Date('2026-12-28T10:00:00Z');
  const b = calculateDailyPrayerBundle(d, 30.0444, 31.2357, 'Egyptian', { timezone: 'Africa/Cairo' });
  const fajrEn = formatPrayerTime(b.prayers[0], 'Africa/Cairo', 'en', 'western');
  const fajrAr = formatPrayerTime(b.prayers[0], 'Africa/Cairo', 'ar', 'arabic');
  const hijriEn = formatHijriDate(d, 'en', 'Africa/Cairo', 'western');
  const hijriAr = formatHijriDate(d, 'ar', 'Africa/Cairo', 'arabic');
  assert.ok(fajrEn.includes('AM'), `Expected AM in ${fajrEn}`);
  assert.ok(fajrAr.includes('ص'), `Expected ص in ${fajrAr}`);
  assert.ok(hijriEn.length > 5 && hijriAr.length > 5);
  return `Fajr EN="${fajrEn}" AR="${fajrAr}" | Hijri EN="${hijriEn}" AR="${hijriAr}"`;
});

// 9. All five daily prayers fire exactly once each across a full day + simulated reload persistence + honest synth labels
check('All 5 prayers trigger once, survive reload JSON, & honest synth labels', () => {
  const d = new Date('2026-12-28T00:00:00Z');
  const b = calculateDailyPrayerBundle(d, 30.0444, 31.2357, 'Egyptian', { timezone: 'Africa/Cairo' });
  assert.equal(b.prayers.length, 5);

  let ledger: FiredLedger = {};
  const firedNames: string[] = [];

  for (const p of b.prayers) {
    const ev = evaluateAdhanTick({
      nowMs: p.timestampMs + 1_000,
      dateKey: b.dateKey,
      schedule: b.prayers,
      ledger,
      adhanEnabled: true,
      perPrayer: ALL_ON,
      doNotDisturb: false,
    });
    assert.equal(ev?.kind, 'trigger', `${p.name} should trigger at arrival`);
    assert.equal(ev?.prayer.name, p.name);
    firedNames.push(ev.prayer.name);

    ledger = markPrayerFired(ledger, b.dateKey, p.name, p.timestampMs + 1_000);
    // Simulate full page reload by serializing and deserializing ledger
    ledger = JSON.parse(JSON.stringify(ledger)) as FiredLedger;

    const afterReload = evaluateAdhanTick({
      nowMs: p.timestampMs + 20_000,
      dateKey: b.dateKey,
      schedule: b.prayers,
      ledger,
      adhanEnabled: true,
      perPrayer: ALL_ON,
      doNotDisturb: false,
    });
    assert.equal(afterReload, null, `${p.name} must NOT replay after simulated reload`);
  }

  assert.deepEqual(firedNames, ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']);

  // Verify disabling only Maghrib skips Maghrib while Isha still triggers
  const maghribOnlyOff = evaluateAdhanTick({
    nowMs: b.prayers[3].timestampMs + 1_000,
    dateKey: b.dateKey,
    schedule: b.prayers,
    ledger: {},
    adhanEnabled: true,
    perPrayer: { ...ALL_ON, Maghrib: false },
    doNotDisturb: false,
  });
  assert.equal(maghribOnlyOff, null, 'Maghrib disabled should not trigger');

  // Verify built-in synth voices honestly state they are NOT a full Adhan,
  // and verified-url full Adhan recordings point strictly to verified Public Domain Archive.org URLs
  let realCount = 0;
  for (const v of BUILTIN_ADHAN_VOICES) {
    if (v.sourceType === 'builtin-synth') {
      assert.ok(v.nameEn.toLowerCase().includes('not a full adhan'), `Expected honest EN label on ${v.id}`);
      assert.ok(v.nameAr.includes('ليس') || v.nameAr.includes('ليست'), `Expected honest AR label on ${v.id}`);
      assert.equal(v.url, undefined, `No external URL on synth ${v.id}`);
      assert.equal(isRealAdhanVoice(v), false);
    } else if (v.sourceType === 'silent') {
      assert.equal(v.url, undefined, `No external URL on silent ${v.id}`);
      assert.equal(isRealAdhanVoice(v), false);
    } else if (v.sourceType === 'verified-url') {
      realCount += 1;
      assert.ok(
        v.url?.startsWith('https://archive.org/download/adhan.notifications/'),
        `Expected verified Archive.org URL on ${v.id}`
      );
      assert.equal(v.licenseLabel, 'Public Domain Mark 1.0');
      assert.equal(isRealAdhanVoice(v), true);
      if (v.localUrl) {
        const diskPath = path.resolve(process.cwd(), 'public', v.localUrl.replace(/^\.\//, ''));
        assert.ok(fs.existsSync(diskPath), `Missing local Adhan file: ${diskPath}`);
        const buf = fs.readFileSync(diskPath);
        assert.ok(buf.length > 1_000_000, `Expected full MP3 (>1MB), got ${buf.length}`);
        assert.equal(buf.subarray(0, 3).toString('ascii'), 'ID3', 'Expected valid ID3 MP3 header');
      }
    }
  }
  assert.ok(realCount >= 5, `Expected >=5 verified full Adhan voices, got ${realCount}`);
  assert.ok(BUILTIN_ADHAN_VOICES.some((v) => v.id === DEFAULT_REAL_ADHAN_ID && v.localUrl));
  assert.ok(BUILTIN_ADHAN_VOICES.some((v) => v.id === DEFAULT_FAJR_ADHAN_ID && v.supportsFajr));

  return `5/5 fired (${firedNames.join(', ')}), reload dup-block OK, ${realCount} verified real Adhans + local ID3 MP3 OK`;
});

console.log(`\nALL ${results.length} TEST GROUPS PASSED.`);
