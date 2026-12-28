// Structured Egypt administrative divisions dataset (27 governorates, 351 centers/markaz, 5,716 cities/villages)
// Source: mo7amed-said-223/egypt-cities (CAPMAS-style hierarchical codes).
// Localities are lazy-loaded so the main application bundle remains fast.

import governoratesRaw from '../data/egyptGovernorates.json';
import centersRaw from '../data/egyptCenters.json';
import { normalizeArabic } from './i18n';
import type { UserLocation } from '../types/redora';

export interface CountryOption {
  code: string;
  name_ar: string;
  name_en: string;
}

export interface EgyptGovernorate {
  id: string;
  code: string;
  name_ar: string;
  name_en: string;
  lat: number;
  lng: number;
}

export interface EgyptCenter {
  id: string;
  governorate_id: string;
  code: string;
  name_ar: string;
  name_en: string;
}

export interface EgyptLocality {
  id: string;
  governorate_id: string;
  center_id: string;
  name_ar: string;
  name_en: string; // Empty string if source had no separate English transliteration
}

export const COUNTRY_OPTIONS: CountryOption[] = [
  { code: 'EG', name_ar: 'مصر', name_en: 'Egypt' },
  { code: 'SA', name_ar: 'المملكة العربية السعودية', name_en: 'Saudi Arabia' },
  { code: 'AE', name_ar: 'الإمارات العربية المتحدة', name_en: 'United Arab Emirates' },
  { code: 'KW', name_ar: 'الكويت', name_en: 'Kuwait' },
  { code: 'QA', name_ar: 'قطر', name_en: 'Qatar' },
  { code: 'BH', name_ar: 'البحرين', name_en: 'Bahrain' },
  { code: 'OM', name_ar: 'عُمان', name_en: 'Oman' },
  { code: 'JO', name_ar: 'الأردن', name_en: 'Jordan' },
  { code: 'PS', name_ar: 'فلسطين', name_en: 'Palestine' },
  { code: 'LB', name_ar: 'لبنان', name_en: 'Lebanon' },
  { code: 'IQ', name_ar: 'العراق', name_en: 'Iraq' },
  { code: 'SY', name_ar: 'سوريا', name_en: 'Syria' },
  { code: 'YE', name_ar: 'اليمن', name_en: 'Yemen' },
  { code: 'LY', name_ar: 'ليبيا', name_en: 'Libya' },
  { code: 'TN', name_ar: 'تونس', name_en: 'Tunisia' },
  { code: 'DZ', name_ar: 'الجزائر', name_en: 'Algeria' },
  { code: 'MA', name_ar: 'المغرب', name_en: 'Morocco' },
  { code: 'SD', name_ar: 'السودان', name_en: 'Sudan' },
  { code: 'TR', name_ar: 'تركيا', name_en: 'Turkey' },
  { code: 'GB', name_ar: 'المملكة المتحدة', name_en: 'United Kingdom' },
  { code: 'DE', name_ar: 'ألمانيا', name_en: 'Germany' },
  { code: 'FR', name_ar: 'فرنسا', name_en: 'France' },
  { code: 'US', name_ar: 'الولايات المتحدة', name_en: 'United States' },
  { code: 'CA', name_ar: 'كندا', name_en: 'Canada' },
  { code: 'OTHER', name_ar: 'دولة أخرى', name_en: 'Other Country' },
];

export const EGYPT_GOVERNORATES: EgyptGovernorate[] = governoratesRaw as EgyptGovernorate[];
export const EGYPT_CENTERS: EgyptCenter[] = centersRaw as EgyptCenter[];

type LocalityTuple = [string, string, string, string, string];
let cachedLocalities: EgyptLocality[] | null = null;
let loadingPromise: Promise<EgyptLocality[]> | null = null;

export async function loadEgyptLocalities(): Promise<EgyptLocality[]> {
  if (cachedLocalities) return cachedLocalities;
  if (loadingPromise) return loadingPromise;
  loadingPromise = import('../data/egyptLocalities.json').then((mod) => {
    const tuples = mod.default as LocalityTuple[];
    cachedLocalities = tuples.map(([id, governorate_id, center_id, name_ar, name_en]) => ({
      id,
      governorate_id,
      center_id,
      name_ar,
      name_en,
    }));
    return cachedLocalities;
  });
  return loadingPromise;
}

export function getCentersForGovernorate(governorateId: string | null | undefined): EgyptCenter[] {
  if (!governorateId) return [];
  return EGYPT_CENTERS.filter((c) => c.governorate_id === governorateId);
}

export function findGovernorate(governorateId: string | null | undefined): EgyptGovernorate | undefined {
  if (!governorateId) return undefined;
  return EGYPT_GOVERNORATES.find((g) => g.id === governorateId);
}

export function findCenter(centerId: string | null | undefined): EgyptCenter | undefined {
  if (!centerId) return undefined;
  return EGYPT_CENTERS.find((c) => c.id === centerId);
}

export function matchesBilingualQuery(query: string, ar: string, en: string): boolean {
  const q = normalizeArabic(query);
  if (!q) return true;
  if (normalizeArabic(ar).includes(q)) return true;
  if (en && en.toLowerCase().includes(query.trim().toLowerCase())) return true;
  return false;
}

export function formatLocationSummary(loc: UserLocation, locale: 'ar' | 'en'): string {
  const isAr = locale === 'ar';
  const parts: string[] = [];

  if (loc.country_code && loc.country_code !== 'EG') {
    const country = COUNTRY_OPTIONS.find((c) => c.code === loc.country_code);
    const label = country ? (isAr ? country.name_ar : country.name_en) : (loc.country_name ?? loc.country_code);
    if (loc.custom_locality) parts.push(loc.custom_locality);
    if (label) parts.push(label);
    return parts.join(isAr ? '، ' : ', ');
  }

  const locality = loc.custom_locality?.trim()
    ? loc.custom_locality.trim()
    : isAr
    ? loc.locality_ar || ''
    : loc.locality_en || loc.locality_ar || '';
  if (locality) parts.push(locality);

  const markaz = isAr ? loc.markaz_ar : loc.markaz_en || loc.markaz_ar;
  if (markaz) parts.push(markaz);

  const gov = isAr ? loc.governorate_ar : loc.governorate_en || loc.governorate_ar;
  if (gov) parts.push(gov);

  if (parts.length > 0) {
    parts.push(isAr ? 'مصر' : 'Egypt');
  }

  return parts.join(isAr ? '، ' : ', ');
}
