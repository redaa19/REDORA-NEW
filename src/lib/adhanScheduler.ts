// Automatic Adhan scheduler & persistent once-per-prayer-per-day ledger.
// Uses absolute epoch timestamps (targetMs) to stay accurate across background tab throttling, sleep, and DST.

import type { AdhanPrayerToggles, PrayerName } from '../types/redora';
import type { PrayerScheduleItem } from './prayerTimes';

export const ADHAN_ARRIVAL_WINDOW_MS = 90 * 1000; // 0..90s after prayer time -> auto-trigger Adhan
export const ADHAN_MISSED_WINDOW_MS = 20 * 60 * 1000; // 90s..20m after prayer time -> gentle missed banner
const LEDGER_STORAGE_KEY_PREFIX = 'redora_adhan_fired_v1_';
const MAX_LEDGER_DAYS = 7;

export type FiredLedger = Record<string, Partial<Record<PrayerName, number>>>;

export type SchedulerEvent =
  | { kind: 'trigger'; prayer: PrayerScheduleItem; dateKey: string; elapsedMs: number }
  | { kind: 'missed'; prayer: PrayerScheduleItem; dateKey: string; elapsedMs: number };

export function loadFiredLedger(scopeKey: string): FiredLedger {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(`${LEDGER_STORAGE_KEY_PREFIX}${scopeKey}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as FiredLedger;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function pruneFiredLedger(ledger: FiredLedger): FiredLedger {
  const keys = Object.keys(ledger).sort();
  if (keys.length <= MAX_LEDGER_DAYS) return ledger;
  const keep = keys.slice(keys.length - MAX_LEDGER_DAYS);
  const out: FiredLedger = {};
  for (const k of keep) out[k] = ledger[k];
  return out;
}

export function saveFiredLedger(scopeKey: string, ledger: FiredLedger): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(`${LEDGER_STORAGE_KEY_PREFIX}${scopeKey}`, JSON.stringify(pruneFiredLedger(ledger)));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function markPrayerFired(
  ledger: FiredLedger,
  dateKey: string,
  prayerName: PrayerName,
  firedAtMs: number
): FiredLedger {
  return pruneFiredLedger({
    ...ledger,
    [dateKey]: {
      ...(ledger[dateKey] ?? {}),
      [prayerName]: firedAtMs,
    },
  });
}

export function hasPrayerFired(
  ledger: FiredLedger,
  dateKey: string,
  prayerName: PrayerName
): boolean {
  return typeof ledger[dateKey]?.[prayerName] === 'number';
}

export interface EvaluateAdhanInput {
  nowMs: number;
  dateKey: string;
  schedule: PrayerScheduleItem[];
  ledger: FiredLedger;
  adhanEnabled: boolean;
  perPrayer: AdhanPrayerToggles;
  doNotDisturb: boolean;
  arrivalWindowMs?: number;
  missedWindowMs?: number;
}

/**
 * Pure scheduler evaluation. Safe to execute in unit tests and on every tick/visibilitychange/focus.
 * Returns at most one actionable event (most recent eligible prayer within the arrival or missed window).
 */
export function evaluateAdhanTick(input: EvaluateAdhanInput): SchedulerEvent | null {
  const {
    nowMs,
    dateKey,
    schedule,
    ledger,
    adhanEnabled,
    perPrayer,
    doNotDisturb,
    arrivalWindowMs = ADHAN_ARRIVAL_WINDOW_MS,
    missedWindowMs = ADHAN_MISSED_WINDOW_MS,
  } = input;

  if (!adhanEnabled || doNotDisturb) return null;

  // Check from latest prayer backwards so if two elapsed while asleep, only the most recent fires.
  for (let i = schedule.length - 1; i >= 0; i--) {
    const prayer = schedule[i];
    if (!perPrayer[prayer.name]) continue;
    if (hasPrayerFired(ledger, dateKey, prayer.name)) continue;

    const elapsedMs = nowMs - prayer.timestampMs;
    if (elapsedMs < 0) continue;
    if (elapsedMs <= arrivalWindowMs) {
      return { kind: 'trigger', prayer, dateKey, elapsedMs };
    }
    if (elapsedMs <= missedWindowMs) {
      return { kind: 'missed', prayer, dateKey, elapsedMs };
    }
  }

  return null;
}
