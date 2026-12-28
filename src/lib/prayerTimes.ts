import {
  CalculationMethod,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PrayerTimes,
} from 'adhan';
import type {
  AsrMethod,
  CityPreset,
  HighLatitudeRuleId,
  PrayerAdjustments,
  PrayerMethod,
  PrayerName,
  UserProfile,
} from '../types/redora';
import { formatNum, type Locale, type NumeralSystem } from './i18n';

export const CITY_PRESETS: CityPreset[] = [
  { name: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357, timezoneOffsetHours: 2, timezone: 'Africa/Cairo' },
  { name: 'Mecca', country: 'Saudi Arabia', latitude: 21.4225, longitude: 39.8262, timezoneOffsetHours: 3, timezone: 'Asia/Riyadh' },
  { name: 'Medina', country: 'Saudi Arabia', latitude: 24.4672, longitude: 39.6112, timezoneOffsetHours: 3, timezone: 'Asia/Riyadh' },
  { name: 'Istanbul', country: 'Turkey', latitude: 41.0082, longitude: 28.9784, timezoneOffsetHours: 3, timezone: 'Europe/Istanbul' },
  { name: 'London', country: 'United Kingdom', latitude: 51.5072, longitude: -0.1276, timezoneOffsetHours: 0, timezone: 'Europe/London' },
  { name: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006, timezoneOffsetHours: -5, timezone: 'America/New_York' },
  { name: 'Dubai', country: 'UAE', latitude: 25.2048, longitude: 55.2708, timezoneOffsetHours: 4, timezone: 'Asia/Dubai' },
  { name: 'Riyadh', country: 'Saudi Arabia', latitude: 24.7136, longitude: 46.6753, timezoneOffsetHours: 3, timezone: 'Asia/Riyadh' },
  { name: 'Kuala Lumpur', country: 'Malaysia', latitude: 3.139, longitude: 101.6869, timezoneOffsetHours: 8, timezone: 'Asia/Kuala_Lumpur' },
  { name: 'Jakarta', country: 'Indonesia', latitude: -6.2088, longitude: 106.8456, timezoneOffsetHours: 7, timezone: 'Asia/Jakarta' },
  { name: 'Toronto', country: 'Canada', latitude: 43.6532, longitude: -79.3832, timezoneOffsetHours: -5, timezone: 'America/Toronto' },
  { name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, timezoneOffsetHours: 1, timezone: 'Europe/Paris' },
];

const CITY_NAMES_AR: Record<string, string> = {
  cairo: 'القاهرة',
  mecca: 'مكة المكرمة',
  makkah: 'مكة المكرمة',
  medina: 'المدينة المنورة',
  madinah: 'المدينة المنورة',
  istanbul: 'إسطنبول',
  london: 'لندن',
  'new york': 'نيويورك',
  dubai: 'دبي',
  riyadh: 'الرياض',
  'kuala lumpur': 'كوالالمبور',
  jakarta: 'جاكرتا',
  toronto: 'تورونتو',
  paris: 'باريس',
  alexandria: 'الإسكندرية',
  giza: 'الجيزة',
};

export function localizeCityName(city: string, locale: Locale): string {
  if (!city || locale !== 'ar') return city;
  const hit = CITY_NAMES_AR[city.trim().toLowerCase()];
  return hit ?? city;
}

const COUNTRY_NAMES_AR: Record<string, string> = {
  egypt: 'مصر',
  'saudi arabia': 'المملكة العربية السعودية',
  turkey: 'تركيا',
  'united kingdom': 'المملكة المتحدة',
  'united states': 'الولايات المتحدة',
  uae: 'الإمارات العربية المتحدة',
  malaysia: 'ماليزيا',
  indonesia: 'إندونيسيا',
  canada: 'كندا',
  france: 'فرنسا',
};

export function localizeCountryName(country: string, locale: Locale): string {
  if (!country || locale !== 'ar') return country;
  const hit = COUNTRY_NAMES_AR[country.trim().toLowerCase()];
  return hit ?? country;
}

export const PRAYER_ORDER: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const DEFAULT_PRAYER_ADJUSTMENTS: PrayerAdjustments = {
  Fajr: 0,
  Dhuhr: 0,
  Asr: 0,
  Maghrib: 0,
  Isha: 0,
};

export interface PrayerScheduleItem {
  name: PrayerName;
  timestampMs: number;
  time24: string;
  time12: string;
  minutesSinceMidnight: number;
}

export interface SunriseInfo {
  timestampMs: number;
  time24: string;
  time12: string;
}

export interface PrayerCalculationOptions {
  timezone?: string;
  asrMethod?: AsrMethod;
  highLatitudeRule?: HighLatitudeRuleId;
  adjustments?: Partial<PrayerAdjustments>;
}

export interface DailyPrayerBundle {
  dateKey: string;
  timezone: string;
  prayers: PrayerScheduleItem[];
  sunrise: SunriseInfo;
}

export function isValidTimezone(tz: string | null | undefined): tz is string {
  if (!tz) return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function getBrowserTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimezone(tz) ? tz : 'UTC';
  } catch {
    return 'UTC';
  }
}

export function resolveProfileTimezone(profile: Pick<UserProfile, 'timezone' | 'country_code' | 'governorate_id' | 'city'>): string {
  if (isValidTimezone(profile.timezone)) return profile.timezone;
  if (profile.country_code === 'EG' || profile.governorate_id) return 'Africa/Cairo';
  const preset = CITY_PRESETS.find((c) => c.name.toLowerCase() === (profile.city ?? '').trim().toLowerCase());
  if (preset) return preset.timezone;
  return getBrowserTimezone();
}

export function getDatePartsInTimezone(date: Date, timezone: string): {
  year: number;
  month: number;
  day: number;
  dateKey: string;
} {
  const safeTz = isValidTimezone(timezone) ? timezone : getBrowserTimezone();
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === 'year')?.value ?? date.getUTCFullYear());
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? date.getUTCMonth() + 1);
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? date.getUTCDate());
  const pad = (n: number) => String(n).padStart(2, '0');
  return { year, month, day, dateKey: `${year}-${pad(month)}-${pad(day)}` };
}

function getTimeInTimezone(timestampMs: number, timezone: string): {
  time24: string;
  time12: string;
  minutesSinceMidnight: number;
} {
  const safeTz = isValidTimezone(timezone) ? timezone : getBrowserTimezone();
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: safeTz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(timestampMs));

  const rawH = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const h24 = rawH === 24 ? 0 : rawH;
  const min = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  return {
    time24: `${pad(h24)}:${pad(min)}`,
    time12: `${h12}:${pad(min)} ${suffix}`,
    minutesSinceMidnight: h24 * 60 + min,
  };
}

export function formatPrayerTime(
  item: Pick<PrayerScheduleItem, 'timestampMs' | 'time24' | 'time12'>,
  timezone: string,
  locale: Locale,
  numerals: NumeralSystem = 'western',
  use24h = false
): string {
  const safeTz = isValidTimezone(timezone) ? timezone : getBrowserTimezone();
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: safeTz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(item.timestampMs));

  const rawH = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const h24 = rawH === 24 ? 0 : rawH;
  const min = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const pad = (n: number) => String(n).padStart(2, '0');

  if (use24h) {
    return formatNum(`${pad(h24)}:${pad(min)}`, numerals);
  }
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const period = h24 >= 12 ? (locale === 'ar' ? 'م' : 'PM') : (locale === 'ar' ? 'ص' : 'AM');
  return `${formatNum(`${h12}:${pad(min)}`, numerals)} ${period}`;
}

export function formatCountdown(diffMs: number, locale: Locale, numerals: NumeralSystem = 'western'): {
  countdown: string;
  shortCountdown: string;
} {
  const totalSeconds = Math.max(0, Math.ceil(diffMs / 1000));
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const countdown = formatNum(`${pad(hrs)}:${pad(mins)}:${pad(secs)}`, numerals);

  let shortCountdown: string;
  if (locale === 'ar') {
    shortCountdown =
      hrs > 0
        ? `${formatNum(hrs, numerals)}س ${formatNum(mins, numerals)}د`
        : `${formatNum(mins, numerals)}د`;
  } else {
    shortCountdown = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  }
  return { countdown, shortCountdown };
}

function buildAdhanParams(
  method: PrayerMethod,
  asrMethod: AsrMethod,
  highLatitudeRule: HighLatitudeRuleId,
  adjustments?: Partial<PrayerAdjustments>
) {
  const params = (() => {
    switch (method) {
      case 'Egyptian':
        return CalculationMethod.Egyptian();
      case 'MWL':
        return CalculationMethod.MuslimWorldLeague();
      case 'ISNA':
        return CalculationMethod.NorthAmerica();
      case 'Karachi':
        return CalculationMethod.Karachi();
      case 'UmmAlQura':
      default:
        return CalculationMethod.UmmAlQura();
    }
  })();

  params.madhab = asrMethod === 'Hanafi' ? Madhab.Hanafi : Madhab.Shafi;

  switch (highLatitudeRule) {
    case 'SeventhOfTheNight':
      params.highLatitudeRule = HighLatitudeRule.SeventhOfTheNight;
      break;
    case 'TwilightAngle':
      params.highLatitudeRule = HighLatitudeRule.TwilightAngle;
      break;
    case 'MiddleOfTheNight':
    default:
      params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight;
      break;
  }

  const clampOffset = (val: number | undefined) => {
    if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
    return Math.max(-60, Math.min(60, Math.round(val)));
  };

  params.adjustments.fajr = clampOffset(adjustments?.Fajr);
  params.adjustments.dhuhr = clampOffset(adjustments?.Dhuhr);
  params.adjustments.asr = clampOffset(adjustments?.Asr);
  params.adjustments.maghrib = clampOffset(adjustments?.Maghrib);
  params.adjustments.isha = clampOffset(adjustments?.Isha);

  return params;
}

function computeForCalendarDay(
  year: number,
  month: number,
  day: number,
  latitude: number,
  longitude: number,
  method: PrayerMethod,
  timezone: string,
  asrMethod: AsrMethod,
  highLatitudeRule: HighLatitudeRuleId,
  adjustments?: Partial<PrayerAdjustments>
): DailyPrayerBundle {
  const safeTz = isValidTimezone(timezone) ? timezone : getBrowserTimezone();
  const safeLat = Math.max(-65, Math.min(65, latitude));
  const safeLng = Math.max(-180, Math.min(180, longitude));

  // adhan reads local Y/M/D getters on the Date object
  const calcDate = new Date(year, month - 1, day, 12, 0, 0);
  const coords = new Coordinates(safeLat, safeLng);
  const params = buildAdhanParams(method, asrMethod, highLatitudeRule, adjustments);
  const pt = new PrayerTimes(coords, calcDate, params);

  const pairs: Array<[PrayerName, Date]> = [
    ['Fajr', pt.fajr],
    ['Dhuhr', pt.dhuhr],
    ['Asr', pt.asr],
    ['Maghrib', pt.maghrib],
    ['Isha', pt.isha],
  ];

  const pad = (n: number) => String(n).padStart(2, '0');
  const dateKey = `${year}-${pad(month)}-${pad(day)}`;

  const prayers: PrayerScheduleItem[] = pairs.map(([name, dt]) => {
    const ms = dt.getTime();
    const t = getTimeInTimezone(ms, safeTz);
    return {
      name,
      timestampMs: ms,
      time24: t.time24,
      time12: t.time12,
      minutesSinceMidnight: t.minutesSinceMidnight,
    };
  });

  const sunriseMs = pt.sunrise.getTime();
  const srTime = getTimeInTimezone(sunriseMs, safeTz);

  return {
    dateKey,
    timezone: safeTz,
    prayers,
    sunrise: {
      timestampMs: sunriseMs,
      time24: srTime.time24,
      time12: srTime.time12,
    },
  };
}

export function calculateDailyPrayerBundle(
  date: Date,
  latitude: number,
  longitude: number,
  method: PrayerMethod,
  options: PrayerCalculationOptions = {}
): DailyPrayerBundle {
  const tz = isValidTimezone(options.timezone) ? options.timezone : getBrowserTimezone();
  const { year, month, day } = getDatePartsInTimezone(date, tz);
  return computeForCalendarDay(
    year,
    month,
    day,
    latitude,
    longitude,
    method,
    tz,
    options.asrMethod ?? 'Shafi',
    options.highLatitudeRule ?? 'TwilightAngle',
    options.adjustments
  );
}

export function calculateNextDayFajr(
  date: Date,
  latitude: number,
  longitude: number,
  method: PrayerMethod,
  options: PrayerCalculationOptions = {}
): PrayerScheduleItem {
  const tz = isValidTimezone(options.timezone) ? options.timezone : getBrowserTimezone();
  const { year, month, day } = getDatePartsInTimezone(date, tz);
  const nextCal = new Date(Date.UTC(year, month - 1, day + 1, 12, 0, 0));
  const bundle = computeForCalendarDay(
    nextCal.getUTCFullYear(),
    nextCal.getUTCMonth() + 1,
    nextCal.getUTCDate(),
    latitude,
    longitude,
    method,
    tz,
    options.asrMethod ?? 'Shafi',
    options.highLatitudeRule ?? 'TwilightAngle',
    options.adjustments
  );
  return bundle.prayers[0];
}

export function calculatePrayerTimes(
  date: Date,
  latitude: number,
  longitude: number,
  method: PrayerMethod,
  timezoneOrOptions?: string | PrayerCalculationOptions
): PrayerScheduleItem[] {
  const options: PrayerCalculationOptions =
    typeof timezoneOrOptions === 'string'
      ? { timezone: timezoneOrOptions }
      : (timezoneOrOptions ?? {});
  return calculateDailyPrayerBundle(date, latitude, longitude, method, options).prayers;
}

export interface NextPrayerResult {
  prayer: PrayerScheduleItem;
  isTomorrow: boolean;
  diffMs: number;
  diffMinutes: number;
  countdown: string;
  shortCountdown: string;
}

export function getNextPrayer(
  schedule: PrayerScheduleItem[],
  now: Date,
  tomorrowFajr?: PrayerScheduleItem,
  locale: Locale = 'en',
  numerals: NumeralSystem = 'western'
): NextPrayerResult {
  const nowMs = now.getTime();
  const upcoming = schedule.find((p) => p.timestampMs > nowMs);
  const isTomorrow = !upcoming;

  const fallbackNext: PrayerScheduleItem = tomorrowFajr ?? {
    ...schedule[0],
    timestampMs: schedule[0].timestampMs + 24 * 60 * 60 * 1000,
  };

  const next = upcoming ?? fallbackNext;
  const diffMs = Math.max(0, next.timestampMs - nowMs);
  const totalSeconds = Math.ceil(diffMs / 1000);
  const diffMinutes = Math.floor(totalSeconds / 60);
  const { countdown, shortCountdown } = formatCountdown(diffMs, locale, numerals);

  return {
    prayer: next,
    isTomorrow,
    diffMs,
    diffMinutes,
    countdown,
    shortCountdown,
  };
}

export function formatHijriDate(
  date: Date,
  locale: Locale = 'en',
  timezone?: string,
  numerals: NumeralSystem = 'western'
): string {
  try {
    const safeTz = isValidTimezone(timezone) ? timezone : undefined;
    const tag =
      locale === 'ar'
        ? numerals === 'arabic'
          ? 'ar-EG-u-ca-islamic-umalqura-nu-arab'
          : 'ar-EG-u-ca-islamic-umalqura-nu-latn'
        : 'en-u-ca-islamic-umalqura';
    return new Intl.DateTimeFormat(tag, {
      ...(safeTz ? { timeZone: safeTz } : {}),
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return locale === 'ar' ? 'التقويم الهجري غير متاح' : 'Hijri calendar unavailable';
  }
}
