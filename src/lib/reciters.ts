// Full Quran Radio & Reciters Catalog integrated from the Nova Island plugin manifest
// Source: https://github.com/NOVA-TECH-KIT/nova-island (nova-next/plugins/quran-radio/manifest.json, GPL-3.0)
// See /LICENSES/GPL-3.0.txt and /THIRD_PARTY_LICENSES.md for license terms and attribution.
// No AI-generated portraits of real reciters and no invented metadata are used.

import rawCatalog from '../data/novaQuranRadioCatalog.json';

export const NOVA_MANIFEST_RAW_URL =
  'https://raw.githubusercontent.com/NOVA-TECH-KIT/nova-island/main/nova-next/plugins/quran-radio/manifest.json';
const CATALOG_CACHE_KEY = 'redora_nova_quran_catalog_v1';

export interface CatalogSourceMeta {
  name: string;
  repository: string;
  manifestPath: string;
  rawUrl: string;
  license: string;
  licenseUrl: string;
  version: string;
  verifiedAt: string;
}

export interface CatalogStats {
  totalStations: number;
  mainRadios: number;
  reciters: number;
  thematicStations: number;
  liveAvailable: number;
  liveUnavailable: number;
  surahServersAvailable: number;
  surahServersTotal: number;
}

export interface RadioStation {
  id: string;
  nameAr: string;
  groupAr: string;
  streamUrl: string;
  liveAvailable: boolean;
  liveStatus: number; // HTTP status from verification probe (0 = unverified in browser refresh)
  accentHex: string;
  initials: string;
}

export interface Reciter extends RadioStation {
  surahServerUrl: string; // Ends with '/'
  rewayaAr: string;
  availableSurahNumbers: number[]; // Exact Surah list from original manifest
  availableSurahs: number; // Convenience count (availableSurahNumbers.length)
  serverAvailable: boolean;
  serverStatus: number;
  sharedSurahServerWith: string[]; // Other reciter IDs sharing this surahs.server URL in the source manifest
  sameNameVariantIds: string[]; // Other reciter IDs sharing the same Arabic name in the source manifest
}

export interface QuranCatalogSnapshot {
  source: CatalogSourceMeta;
  stats: CatalogStats;
  mainRadios: RadioStation[];
  reciters: Reciter[];
  thematicStations: RadioStation[];
  unavailableStations: RadioStation[];
}

interface RawStationEntry {
  id: string;
  name: string;
  group: string;
  url: string;
  liveAvailable?: boolean;
  liveStatus?: number;
  surahs?: {
    server: string;
    rewaya: string;
    list: number[];
    serverAvailable?: boolean;
    serverStatus?: number;
  };
  sharedSurahServerWith?: string[];
  sameNameVariantIds?: string[];
}

interface RawCatalogFile {
  source: CatalogSourceMeta;
  stats: CatalogStats;
  stations: RawStationEntry[];
}

const ACCENT_PALETTE = ['#10b981', '#c59b4b', '#0f766e', '#b48a3e', '#059669', '#0d9488', '#d4af63', '#047857'];

function isSafeHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function hashToAccent(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return ACCENT_PALETTE[hash % ACCENT_PALETTE.length];
}

function makeArabicMonogram(nameAr: string): string {
  const cleaned = nameAr.replace(/[()\-_.,]/g, ' ').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'ق';
  if (words.length === 1) return words[0].slice(0, 2);
  const first = words[0][0] ?? '';
  const last = words[words.length - 1][0] ?? '';
  return `${first}${last}`;
}

function normalizeStations(rawStations: RawStationEntry[]): {
  mainRadios: RadioStation[];
  reciters: Reciter[];
  thematicStations: RadioStation[];
  unavailableStations: RadioStation[];
} {
  // Compute shared Surah servers & duplicate Arabic names safely even when refreshing live upstream JSON
  const byServer = new Map<string, string[]>();
  const byName = new Map<string, string[]>();
  for (const st of rawStations) {
    if (!st.surahs || !isSafeHttpsUrl(st.surahs.server)) continue;
    const srv = st.surahs.server.endsWith('/') ? st.surahs.server : `${st.surahs.server}/`;
    const srvList = byServer.get(srv) ?? [];
    srvList.push(st.id);
    byServer.set(srv, srvList);

    const nmList = byName.get(st.name) ?? [];
    nmList.push(st.id);
    byName.set(st.name, nmList);
  }

  const mainRadios: RadioStation[] = [];
  const reciters: Reciter[] = [];
  const thematicStations: RadioStation[] = [];
  const unavailableStations: RadioStation[] = [];

  for (const st of rawStations) {
    if (!st || typeof st.id !== 'string' || typeof st.name !== 'string' || typeof st.url !== 'string') continue;
    if (!isSafeHttpsUrl(st.url)) continue;

    const liveAvailable = st.liveAvailable !== undefined ? Boolean(st.liveAvailable) : true;
    const liveStatus = typeof st.liveStatus === 'number' ? st.liveStatus : 0;

    const base: RadioStation = {
      id: st.id,
      nameAr: st.name,
      groupAr: st.group || 'تلاوات',
      streamUrl: st.url,
      liveAvailable,
      liveStatus,
      accentHex: hashToAccent(st.id),
      initials: makeArabicMonogram(st.name),
    };

    if (st.surahs && typeof st.surahs.server === 'string' && isSafeHttpsUrl(st.surahs.server) && Array.isArray(st.surahs.list)) {
      const serverUrl = st.surahs.server.endsWith('/') ? st.surahs.server : `${st.surahs.server}/`;
      const validSurahs = Array.from(
        new Set(st.surahs.list.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= 114))
      ).sort((a, b) => a - b);

      const reciter: Reciter = {
        ...base,
        surahServerUrl: serverUrl,
        rewayaAr: typeof st.surahs.rewaya === 'string' ? st.surahs.rewaya : '',
        availableSurahNumbers: validSurahs,
        availableSurahs: validSurahs.length,
        serverAvailable: st.surahs.serverAvailable !== undefined ? Boolean(st.surahs.serverAvailable) : true,
        serverStatus: typeof st.surahs.serverStatus === 'number' ? st.surahs.serverStatus : 0,
        sharedSurahServerWith:
          st.sharedSurahServerWith ?? (byServer.get(serverUrl) ?? []).filter((id) => id !== st.id),
        sameNameVariantIds:
          st.sameNameVariantIds ?? (byName.get(st.name) ?? []).filter((id) => id !== st.id),
      };
      reciters.push(reciter);
      continue;
    }

    if (st.group === 'الإذاعات') {
      mainRadios.push(base);
    } else if (!liveAvailable) {
      unavailableStations.push(base);
    } else {
      thematicStations.push(base);
    }
  }

  return { mainRadios, reciters, thematicStations, unavailableStations };
}

function buildBundledSnapshot(): QuranCatalogSnapshot {
  const file = rawCatalog as RawCatalogFile;
  const normalized = normalizeStations(file.stations);
  return {
    source: file.source,
    stats: file.stats,
    ...normalized,
  };
}

export const BUNDLED_CATALOG: QuranCatalogSnapshot = buildBundledSnapshot();

export function loadActiveCatalog(): QuranCatalogSnapshot {
  if (typeof window === 'undefined') return BUNDLED_CATALOG;
  try {
    const raw = window.localStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return BUNDLED_CATALOG;
    const parsed = JSON.parse(raw) as RawCatalogFile;
    if (!parsed || !Array.isArray(parsed.stations) || parsed.stations.length === 0) {
      return BUNDLED_CATALOG;
    }
    const normalized = normalizeStations(parsed.stations);
    if (normalized.reciters.length === 0) return BUNDLED_CATALOG;
    return {
      source: parsed.source,
      stats: {
        totalStations: normalized.mainRadios.length + normalized.reciters.length + normalized.thematicStations.length + normalized.unavailableStations.length,
        mainRadios: normalized.mainRadios.length,
        reciters: normalized.reciters.length,
        thematicStations: normalized.thematicStations.length + normalized.unavailableStations.length,
        liveAvailable:
          normalized.mainRadios.filter((s) => s.liveAvailable).length +
          normalized.reciters.filter((s) => s.liveAvailable).length +
          normalized.thematicStations.length,
        liveUnavailable: normalized.unavailableStations.length,
        surahServersAvailable: new Set(normalized.reciters.filter((r) => r.serverAvailable).map((r) => r.surahServerUrl)).size,
        surahServersTotal: new Set(normalized.reciters.map((r) => r.surahServerUrl)).size,
      },
      ...normalized,
    };
  } catch {
    return BUNDLED_CATALOG;
  }
}

export function resetCatalogToBundled(): QuranCatalogSnapshot {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(CATALOG_CACHE_KEY);
  }
  return BUNDLED_CATALOG;
}

export async function refreshCatalogFromUpstream(): Promise<QuranCatalogSnapshot> {
  const res = await fetch(NOVA_MANIFEST_RAW_URL, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const upstream = (await res.json()) as { version?: string; stations?: RawStationEntry[] };
  if (!upstream || !Array.isArray(upstream.stations) || upstream.stations.length === 0) {
    throw new Error('Invalid manifest format');
  }

  // Carry over prior known HTTP probe failures (such as translation-quran-korean HTTP 401)
  // so refreshing never silently promotes a known-broken stream without re-verification.
  const priorUnavailable = new Map<string, number>();
  for (const s of BUNDLED_CATALOG.unavailableStations) {
    priorUnavailable.set(s.id, s.liveStatus);
  }

  const annotated: RawStationEntry[] = upstream.stations
    .filter((s) => s && typeof s.id === 'string' && typeof s.name === 'string' && typeof s.url === 'string' && isSafeHttpsUrl(s.url))
    .map((s) => {
      const knownFailStatus = priorUnavailable.get(s.id);
      if (knownFailStatus !== undefined) {
        return { ...s, liveAvailable: false, liveStatus: knownFailStatus };
      }
      return { ...s, liveAvailable: true, liveStatus: 0 };
    });

  const normalized = normalizeStations(annotated);
  const payload: RawCatalogFile = {
    source: {
      ...BUNDLED_CATALOG.source,
      version: typeof upstream.version === 'string' ? upstream.version : BUNDLED_CATALOG.source.version,
      verifiedAt: new Date().toISOString(),
    },
    stats: {
      totalStations: annotated.length,
      mainRadios: normalized.mainRadios.length,
      reciters: normalized.reciters.length,
      thematicStations: normalized.thematicStations.length + normalized.unavailableStations.length,
      liveAvailable: annotated.filter((s) => s.liveAvailable !== false).length,
      liveUnavailable: normalized.unavailableStations.length,
      surahServersAvailable: new Set(normalized.reciters.map((r) => r.surahServerUrl)).size,
      surahServersTotal: new Set(normalized.reciters.map((r) => r.surahServerUrl)).size,
    },
    stations: annotated,
  };

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(payload));
  }

  return {
    source: payload.source,
    stats: payload.stats,
    ...normalized,
  };
}

export const INITIAL_RECITERS: Reciter[] = BUNDLED_CATALOG.reciters;
export const MAIN_RADIO_STATIONS: RadioStation[] = BUNDLED_CATALOG.mainRadios;

export function getUniqueRiwayat(reciters: Reciter[]): string[] {
  const counts = new Map<string, number>();
  for (const r of reciters) {
    if (!r.rewayaAr) continue;
    counts.set(r.rewayaAr, (counts.get(r.rewayaAr) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);
}

export function getDefaultSurahForReciter(reciter: Reciter, preferredSurah = 1): number {
  if (reciter.availableSurahNumbers.includes(preferredSurah)) return preferredSurah;
  return reciter.availableSurahNumbers[0] ?? 1;
}

export function buildSurahAudioUrl(reciter: Reciter, surahNumber: number): string {
  const safeNum = getDefaultSurahForReciter(reciter, surahNumber);
  const base = reciter.surahServerUrl.endsWith('/') ? reciter.surahServerUrl : `${reciter.surahServerUrl}/`;
  return `${base}${String(safeNum).padStart(3, '0')}.mp3`;
}

export function pickDefaultReciter(reciters: Reciter[]): Reciter {
  return (
    reciters.find((r) => r.id === 'mishary-alafasi') ??
    reciters.find((r) => r.id === 'mahmoud-khalil-alhussary') ??
    reciters[0]
  );
}
