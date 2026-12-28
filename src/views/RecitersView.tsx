import React, { useState, useMemo } from 'react';
import {
  Play,
  Pause,
  Heart,
  Search,
  Download,
  SkipBack,
  SkipForward,
  Repeat,
  Timer,
  Radio,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import {
  buildSurahAudioUrl,
  getDefaultSurahForReciter,
  getUniqueRiwayat,
  type QuranCatalogSnapshot,
  type RadioStation,
  type Reciter,
} from '../lib/reciters';
import { ALL_SURAHS } from '../lib/quranCatalog';
import { formatNum, normalizeArabic, type Locale, type NumeralSystem, type Translations } from '../lib/i18n';
import { TiltCard3D } from '../components/Spatial3D';

type LibraryTab = 'all' | 'fav' | 'recent' | 'complete' | 'partial' | 'variants' | 'thematic';

interface RecitersViewProps {
  locale: Locale;
  numerals: NumeralSystem;
  t: Translations['reciters'];
  catalog: QuranCatalogSnapshot;
  isRefreshingCatalog: boolean;
  catalogNotice: string | null;
  onRefreshCatalog: () => void;
  onResetCatalog: () => void;
  playbackMode: 'surah' | 'live';
  activeReciter: Reciter;
  activeStation: RadioStation | null;
  activeSurah: number;
  isPlaying: boolean;
  progress: number;
  duration: number;
  playbackSpeed: number;
  repeatSurah: boolean;
  sleepMinutes: number | null;
  favoriteReciterIds: string[];
  recentlyPlayed: Array<{ reciterId: string; surahNumber: number; timestamp: string }>;
  audioError: string | null;
  onPlaySelection: (reciter: Reciter, surahNumber: number) => void;
  onPlayLiveStation: (station: RadioStation) => void;
  onTogglePlay: () => void;
  onSeek: (pct: number) => void;
  onChangeSpeed: (speed: number) => void;
  onToggleRepeat: () => void;
  onSetSleepTimer: (mins: number | null) => void;
  onToggleFavoriteReciter: (id: string) => void;
}

const INITIAL_RENDER_LIMIT = 24;

export const RecitersView: React.FC<RecitersViewProps> = ({
  locale,
  numerals,
  t,
  catalog,
  isRefreshingCatalog,
  catalogNotice,
  onRefreshCatalog,
  onResetCatalog,
  playbackMode,
  activeReciter,
  activeStation,
  activeSurah,
  isPlaying,
  progress,
  duration,
  playbackSpeed,
  repeatSurah,
  sleepMinutes,
  favoriteReciterIds,
  recentlyPlayed,
  audioError,
  onPlaySelection,
  onPlayLiveStation,
  onTogglePlay,
  onSeek,
  onChangeSpeed,
  onToggleRepeat,
  onSetSleepTimer,
  onToggleFavoriteReciter,
}) => {
  const isAr = locale === 'ar';
  const [filterTab, setFilterTab] = useState<LibraryTab>('all');
  const [query, setQuery] = useState('');
  const [selectedRiwayah, setSelectedRiwayah] = useState<string>('all');
  const [thematicGroup, setThematicGroup] = useState<string>('all');
  const [selectedReciter, setSelectedReciter] = useState<Reciter>(activeReciter);
  const [surahSearch, setSurahSearch] = useState('');
  const [showAllCards, setShowAllCards] = useState(false);

  const num = (v: number | string) => formatNum(v, numerals);

  // Keep selectedReciter synced if catalog refreshes
  const resolvedSelectedReciter = useMemo(() => {
    return catalog.reciters.find((r) => r.id === selectedReciter.id) ?? activeReciter;
  }, [catalog.reciters, selectedReciter.id, activeReciter]);

  const riwayatOptions = useMemo(() => getUniqueRiwayat(catalog.reciters), [catalog.reciters]);

  const thematicGroups = useMemo(() => {
    const groups = new Set<string>();
    for (const s of catalog.thematicStations) groups.add(s.groupAr);
    return Array.from(groups);
  }, [catalog.thematicStations]);

  const visibleReciters = useMemo(() => {
    if (filterTab === 'thematic') return [];
    const q = normalizeArabic(query.trim());
    return catalog.reciters.filter((r) => {
      if (filterTab === 'fav' && !favoriteReciterIds.includes(r.id)) return false;
      if (filterTab === 'recent' && !recentlyPlayed.some((p) => p.reciterId === r.id)) return false;
      if (filterTab === 'complete' && r.availableSurahs < 114) return false;
      if (filterTab === 'partial' && r.availableSurahs >= 114) return false;
      if (filterTab === 'variants' && r.sameNameVariantIds.length === 0) return false;
      if (selectedRiwayah !== 'all' && r.rewayaAr !== selectedRiwayah) return false;
      if (!q) return true;
      return (
        normalizeArabic(r.nameAr).includes(q) ||
        r.id.toLowerCase().includes(q) ||
        normalizeArabic(r.rewayaAr).includes(q)
      );
    });
  }, [catalog.reciters, filterTab, query, selectedRiwayah, favoriteReciterIds, recentlyPlayed]);

  const renderedReciters = useMemo(() => {
    const autoExpand = showAllCards || query.trim().length > 0 || filterTab !== 'all' || selectedRiwayah !== 'all';
    return autoExpand ? visibleReciters : visibleReciters.slice(0, INITIAL_RENDER_LIMIT);
  }, [visibleReciters, showAllCards, query, filterTab, selectedRiwayah]);

  const visibleThematic = useMemo(() => {
    if (filterTab !== 'thematic') return [];
    const q = normalizeArabic(query.trim());
    return catalog.thematicStations.filter((s) => {
      if (thematicGroup !== 'all' && s.groupAr !== thematicGroup) return false;
      if (!q) return true;
      return (
        normalizeArabic(s.nameAr).includes(q) ||
        normalizeArabic(s.groupAr).includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    });
  }, [catalog.thematicStations, filterTab, thematicGroup, query]);

  const availableSurahsForSelected = useMemo(() => {
    const allowed = new Set(resolvedSelectedReciter.availableSurahNumbers);
    const list = ALL_SURAHS.filter((s) => allowed.has(s.number));
    const q = normalizeArabic(surahSearch.trim());
    if (!q) return list;
    return list.filter(
      (s) =>
        normalizeArabic(s.nameAr).includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [resolvedSelectedReciter.availableSurahNumbers, surahSearch]);

  const currentSurahMeta = ALL_SURAHS.find((s) => s.number === activeSurah) ?? ALL_SURAHS[0];
  const isLive = playbackMode === 'live' && activeStation !== null;

  const fmtTime = (secs: number) => {
    if (!Number.isFinite(secs) || secs <= 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStepSurah = (dir: -1 | 1) => {
    const list = activeReciter.availableSurahNumbers;
    if (list.length === 0) return;
    const idx = list.indexOf(activeSurah);
    const nextIdx = idx === -1 ? 0 : Math.max(0, Math.min(list.length - 1, idx + dir));
    onPlaySelection(activeReciter, list[nextIdx]);
  };

  const heroTitle = isLive
    ? activeStation.nameAr
    : isAr
    ? currentSurahMeta.nameAr
    : currentSurahMeta.nameEn;

  const heroSubtitle = isLive
    ? isAr
      ? `بث مباشر · ${activeStation.groupAr}`
      : `Live Broadcast · ${activeStation.groupAr}`
    : `${activeReciter.rewayaAr} · ${activeReciter.id}`;

  const heroAccent = isLive ? activeStation.accentHex : activeReciter.accentHex;
  const heroInitials = isLive ? activeStation.initials : activeReciter.initials;

  return (
    <div className="mx-auto max-w-[1240px] space-y-5">
      {/* Now Playing Hero Console */}
      <TiltCard3D maxTilt={1.6} className="glass-panel rounded-[28px] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-bold text-white shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${heroAccent}, #0f1714)`,
              }}
            >
              {isLive ? <Radio className="h-7 w-7" /> : heroInitials}
            </div>
            <div className="min-w-0">
              <div className="text-xs text-[#9a732f] dark:text-[#d4af63]">
                {isLive ? (isAr ? 'الإذاعة المباشرة الآن' : 'Now Streaming Live') : t.nowPlaying}
              </div>
              <h1 className="truncate font-display text-xl font-semibold">
                {heroTitle}
                {!isLive && (
                  <>
                    <span className="mx-2 text-slate-400">·</span>
                    <span className="font-normal text-slate-600 dark:text-slate-300">
                      {activeReciter.nameAr}
                    </span>
                  </>
                )}
              </h1>
              <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                {heroSubtitle}
              </div>
            </div>
          </div>

          {/* Animated Waveform Visualizer */}
          <div className="flex h-10 items-end gap-1 shrink-0" aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <span
                key={i}
                className={`w-1 rounded-full ${isPlaying ? 'wave-bar' : ''}`}
                style={{
                  height: `${24 + ((i * 19) % 72)}%`,
                  backgroundColor: i % 3 === 0 ? 'var(--accent-secondary)' : 'var(--accent-primary)',
                  animationDelay: `${(i % 7) * 0.11}s`,
                  opacity: isPlaying ? 0.95 : 0.35,
                }}
              />
            ))}
          </div>
        </div>

        {/* Scrubber & Controls */}
        <div className="mt-5 space-y-3">
          {!isLive ? (
            <div className="flex items-center gap-3">
              <span className="font-mono-nums text-[11px] text-slate-500">{fmtTime(progress)}</span>
              <input
                type="range"
                min={0}
                max={100}
                step={0.1}
                value={duration > 0 ? (progress / duration) * 100 : 0}
                onChange={(e) => onSeek(parseFloat(e.target.value))}
                className="flex-1 accent-emerald-600"
              />
              <span className="font-mono-nums text-[11px] text-slate-500">{fmtTime(duration)}</span>
            </div>
          ) : (
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-400">
                <span className={`h-2 w-2 rounded-full ${isPlaying ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'}`} />
                {isAr ? 'بث إذاعي مستمر' : 'Continuous live radio stream'}
              </span>
              <span className="truncate font-mono text-[11px]">{activeStation.id}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {!isLive && (
                <button
                  type="button"
                  aria-label={isAr ? 'السورة السابقة المتاحة' : 'Previous available Surah'}
                  onClick={() => handleStepSurah(-1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.06] dark:bg-white/[0.1]"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                className="accent-btn flex h-11 w-11 items-center justify-center rounded-full"
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ms-0.5 h-5 w-5" />}
              </button>
              {!isLive && (
                <>
                  <button
                    type="button"
                    aria-label={isAr ? 'السورة التالية المتاحة' : 'Next available Surah'}
                    onClick={() => handleStepSurah(1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.06] dark:bg-white/[0.1]"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onToggleRepeat}
                    title={t.repeatSurah}
                    className={`rounded-xl px-3 py-2 text-xs font-medium flex items-center gap-1 ${
                      repeatSurah
                        ? 'bg-emerald-600/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-black/[0.05] dark:bg-white/[0.07]'
                    }`}
                  >
                    <Repeat className="h-3.5 w-3.5" />
                    {t.repeatSurah}
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isLive && (
                <select
                  value={playbackSpeed}
                  onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
                  aria-label={t.speed}
                  className="rounded-xl border border-black/10 bg-white/70 px-2.5 py-1.5 font-mono-nums text-xs dark:border-white/10 dark:bg-black/30"
                >
                  {[0.75, 1, 1.25, 1.5].map((sp) => (
                    <option key={sp} value={sp}>{sp}×</option>
                  ))}
                </select>
              )}

              <div className="flex items-center gap-1 rounded-xl bg-black/[0.05] px-2 py-1 text-xs dark:bg-white/[0.07]">
                <Timer className="h-3.5 w-3.5 text-[#b48a3e]" />
                <select
                  value={sleepMinutes ?? 0}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    onSetSleepTimer(v > 0 ? v : null);
                  }}
                  aria-label={t.sleepTimer}
                  className="bg-transparent text-xs focus:outline-none"
                >
                  <option value={0}>{t.sleepTimer}</option>
                  <option value={15}>15m</option>
                  <option value={30}>30m</option>
                  <option value={60}>60m</option>
                </select>
              </div>

              {!isLive && (
                <a
                  href={buildSurahAudioUrl(activeReciter, activeSurah)}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="flex items-center gap-1.5 rounded-xl bg-black/[0.06] px-3 py-1.5 text-xs font-medium hover:bg-black/10 dark:bg-white/[0.08]"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.downloadAudio}
                </a>
              )}
            </div>
          </div>

          {audioError && (
            <p className="flex items-center gap-2 rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-700 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {audioError}
            </p>
          )}
        </div>
      </TiltCard3D>

      {/* Primary Quran Radio Stations (Cairo & Saudi) */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="font-display text-base font-semibold">
            {isAr ? 'إذاعات القرآن الكريم المباشرة' : 'Live Quran Radio Stations'}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isRefreshingCatalog}
              onClick={onRefreshCatalog}
              className="flex items-center gap-1.5 rounded-xl bg-black/[0.05] px-3 py-1.5 text-xs font-medium hover:bg-black/10 disabled:opacity-60 dark:bg-white/[0.07] dark:hover:bg-white/[0.12]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshingCatalog ? 'animate-spin' : ''}`} />
              {isAr ? 'تحديث القائمة' : 'Refresh Catalog'}
            </button>
            <button
              type="button"
              onClick={onResetCatalog}
              title={isAr ? 'العودة إلى النسخة الموثقة' : 'Restore verified snapshot'}
              className="rounded-xl bg-black/[0.04] p-1.5 text-slate-500 hover:bg-black/10 dark:bg-white/[0.06]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        {catalogNotice && (
          <p className="px-1 text-xs text-emerald-700 dark:text-emerald-400">{catalogNotice}</p>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {catalog.mainRadios.map((station) => {
            const active = isLive && activeStation?.id === station.id;
            return (
              <TiltCard3D
                key={station.id}
                maxTilt={2.6}
                className={`glass-panel flex items-center justify-between gap-4 rounded-[26px] p-5 ${
                  active ? 'ring-2 ring-emerald-500/50' : ''
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
                    style={{ background: `linear-gradient(135deg, ${station.accentHex}, #0f1714)` }}
                  >
                    <Radio className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-semibold">{station.nameAr}</div>
                    <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {station.id} · {station.liveAvailable ? (isAr ? 'متاح مباشر' : 'Live stream verified') : `HTTP ${station.liveStatus}`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!station.liveAvailable}
                  onClick={() => (active ? onTogglePlay() : onPlayLiveStation(station))}
                  className="accent-btn flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-medium disabled:opacity-45"
                >
                  {active && isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {active && isPlaying ? (isAr ? 'إيقاف' : 'Pause') : (isAr ? 'تشغيل' : 'Listen')}
                </button>
              </TiltCard3D>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Reciters & Thematic Library */}
        <section className="glass-panel rounded-[28px] p-5 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold">
                {isAr ? `مكتبة القرّاء (${num(catalog.reciters.length)})` : `Reciters Library (${num(catalog.reciters.length)})`}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isAr
                  ? `${num(catalog.stats.surahServersAvailable)} خادم سور متاح · ${num(catalog.stats.liveAvailable)} بث مباشر متاح`
                  : `${num(catalog.stats.surahServersAvailable)}/${num(catalog.stats.surahServersTotal)} Surah servers verified · ${num(catalog.stats.liveAvailable)}/${num(catalog.stats.totalStations)} live streams`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={isAr ? 'ابحث بالاسم أو المعرّف أو الرواية...' : 'Search Arabic name, ID, or Riwayah...'}
                  className="rounded-xl border border-black/10 bg-white/70 py-1.5 pe-3 ps-8 text-xs dark:border-white/10 dark:bg-black/25"
                />
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-black/[0.045] p-1 dark:bg-white/[0.06]">
            {([
              ['all', isAr ? `الكل (${num(catalog.reciters.length)})` : `All (${num(catalog.reciters.length)})`],
              ['fav', t.favorites],
              ['recent', t.recentlyPlayed],
              ['complete', isAr ? '114 سورة' : 'Complete (114)'],
              ['partial', isAr ? 'جزئي' : 'Partial (<114)'],
              ['variants', isAr ? 'تعدد الروايات' : 'Multi-Variant'],
              ['thematic', isAr ? `إذاعات أخرى (${num(catalog.thematicStations.length)})` : `More Radios (${num(catalog.thematicStations.length)})`],
            ] as Array<[LibraryTab, string]>).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilterTab(id)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap ${
                  filterTab === id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Secondary Filter (Riwayah or Thematic Group) */}
          {filterTab !== 'thematic' ? (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedRiwayah}
                onChange={(e) => setSelectedRiwayah(e.target.value)}
                aria-label={isAr ? 'تصفية حسب الرواية' : 'Filter by Riwayah'}
                className="rounded-xl border border-black/10 bg-white/70 px-3 py-1.5 text-xs dark:border-white/10 dark:bg-black/30"
              >
                <option value="all">{isAr ? 'جميع الروايات الموثقة' : 'All verified Riwayat'}</option>
                {riwayatOptions.map((rw) => (
                  <option key={rw} value={rw}>{rw}</option>
                ))}
              </select>
              {(selectedRiwayah !== 'all' || query.trim()) && (
                <span className="text-[11px] text-slate-500">
                  {isAr ? `النتائج: ${num(visibleReciters.length)}` : `${num(visibleReciters.length)} matching`}
                </span>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setThematicGroup('all')}
                className={`rounded-lg px-2.5 py-1 text-[11px] ${
                  thematicGroup === 'all' ? 'bg-emerald-600 text-white' : 'bg-black/[0.05] dark:bg-white/[0.08]'
                }`}
              >
                {isAr ? 'الكل' : 'All'}
              </button>
              {thematicGroups.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setThematicGroup(g)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] ${
                    thematicGroup === g ? 'bg-emerald-600 text-white' : 'bg-black/[0.05] dark:bg-white/[0.08]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          )}

          {/* Cards Grid */}
          {filterTab !== 'thematic' ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {renderedReciters.map((r) => {
                  const isSelected = resolvedSelectedReciter.id === r.id;
                  const isFav = favoriteReciterIds.includes(r.id);
                  const liveActive = isLive && activeStation?.id === r.id;
                  return (
                    <TiltCard3D
                      key={r.id}
                      maxTilt={2.6}
                      className={`flex flex-col justify-between rounded-2xl p-4 transition-colors ${
                        isSelected
                          ? 'bg-emerald-600/14 ring-1 ring-emerald-500/35'
                          : 'bg-black/[0.035] hover:bg-black/[0.06] dark:bg-white/[0.045] dark:hover:bg-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedReciter(r)}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-arabic text-base font-bold text-white"
                          style={{ background: `linear-gradient(135deg, ${r.accentHex}, #111815)` }}
                        >
                          {r.initials}
                        </button>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => setSelectedReciter(r)}
                            className="block w-full truncate text-start font-display text-sm font-semibold hover:underline"
                          >
                            {r.nameAr}
                          </button>
                          <div className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            {r.id}
                          </div>
                          <div className="mt-0.5 truncate text-[11px] text-[#9a732f] dark:text-[#d4af63]">
                            {r.rewayaAr}
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={t.favorites}
                          onClick={() => onToggleFavoriteReciter(r.id)}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          <Heart className={`h-4 w-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                      </div>

                      {r.sharedSurahServerWith.length > 0 && (
                        <p className="mt-2 rounded-lg bg-black/[0.04] px-2 py-1 text-[10px] leading-snug text-slate-600 dark:bg-white/[0.05] dark:text-slate-300">
                          {isAr
                            ? 'خادم السور مشترك مع نسخة أخرى في المصدر الأصلي؛ البث المباشر مستقل.'
                            : 'Surah server URL is shared with another variant in the source manifest; live radio stream is distinct.'}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono-nums text-slate-500">
                          {num(r.availableSurahs)}/114 {isAr ? 'سورة' : 'Surahs'}
                        </span>
                        <div className="flex items-center gap-2">
                          {r.liveAvailable && (
                            <button
                              type="button"
                              onClick={() => onPlayLiveStation(r)}
                              className={`flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition-colors ${
                                liveActive
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-black/[0.06] text-slate-700 hover:bg-black/10 dark:bg-white/[0.09] dark:text-slate-200'
                              }`}
                            >
                              <Radio className="h-3 w-3" />
                              {isAr ? 'بث' : 'Live'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedReciter(r);
                              const target = getDefaultSurahForReciter(r, activeSurah);
                              onPlaySelection(r, target);
                            }}
                            className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                          >
                            {isAr ? 'السور' : 'Surahs'}
                          </button>
                        </div>
                      </div>
                    </TiltCard3D>
                  );
                })}
              </div>

              {renderedReciters.length < visibleReciters.length && (
                <button
                  type="button"
                  onClick={() => setShowAllCards(true)}
                  className="w-full rounded-2xl bg-black/[0.05] py-2.5 text-xs font-medium hover:bg-black/10 dark:bg-white/[0.07] dark:hover:bg-white/[0.12]"
                >
                  {isAr
                    ? `عرض جميع القرّاء (${num(visibleReciters.length)})`
                    : `Show all ${num(visibleReciters.length)} reciters`}
                </button>
              )}

              {visibleReciters.length === 0 && (
                <p className="py-8 text-center text-xs text-slate-500">
                  {isAr ? 'لا توجد نتائج مطابقة.' : 'No matching reciters found.'}
                </p>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {visibleThematic.map((st) => {
                  const active = isLive && activeStation?.id === st.id;
                  return (
                    <div
                      key={st.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl p-3.5 ${
                        active ? 'bg-emerald-600/15 ring-1 ring-emerald-500/40' : 'bg-black/[0.035] dark:bg-white/[0.045]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold">{st.nameAr}</div>
                        <div className="truncate text-[10px] text-slate-500">{st.groupAr} · {st.id}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => (active ? onTogglePlay() : onPlayLiveStation(st))}
                        className="accent-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                        aria-label={isAr ? `تشغيل ${st.nameAr}` : `Play ${st.nameAr}`}
                      >
                        {active && isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  );
                })}
              </div>

              {catalog.unavailableStations.length > 0 && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {isAr ? 'مصادر غير متاحة حالياً (تم التحقق منها)' : 'Unavailable Source Streams (Verified Honestly)'}
                  </div>
                  {catalog.unavailableStations.map((u) => (
                    <div key={u.id} className="flex items-center justify-between text-[11px] text-slate-700 dark:text-slate-300">
                      <span>{u.nameAr} ({u.id})</span>
                      <span className="font-mono">HTTP {u.liveStatus}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* GPL-3.0 Attribution Footer */}
          <div className="border-t border-black/[0.06] pt-3 text-[11px] leading-relaxed text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                {isAr
                  ? `البيانات من قائمة Nova Island Quran Radio (الإصدار ${catalog.source.version}) — مرخصة بموجب GPL-3.0.`
                  : `Catalog data adapted from Nova Island Quran Radio manifest (v${catalog.source.version}, ${catalog.source.license}).`}
              </span>
              <a
                href={catalog.source.repository}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 hover:underline dark:text-emerald-400"
              >
                NOVA-TECH-KIT/nova-island
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="mt-0.5 font-mono text-[10px] opacity-80">
              {catalog.source.manifestPath} · Verified: {catalog.source.verifiedAt.slice(0, 10)} · See /LICENSES/GPL-3.0.txt
            </div>
          </div>
        </section>

        {/* Surah Selector for Selected Reciter */}
        <section className="glass-panel rounded-[28px] p-5 lg:col-span-5 flex flex-col max-h-[760px]">
          <div className="mb-3 space-y-1">
            <h2 className="font-display text-base font-semibold">
              {t.selectSurah} ({num(resolvedSelectedReciter.availableSurahs)})
            </h2>
            <p className="text-xs font-medium text-slate-800 dark:text-slate-100">
              {resolvedSelectedReciter.nameAr}
            </p>
            <p className="text-[11px] text-[#9a732f] dark:text-[#d4af63]">
              {resolvedSelectedReciter.rewayaAr} · <span className="font-mono">{resolvedSelectedReciter.id}</span>
            </p>
            <input
              type="text"
              value={surahSearch}
              onChange={(e) => setSurahSearch(e.target.value)}
              placeholder={isAr ? 'بحث في السور المتاحة...' : 'Filter available Surahs...'}
              className="mt-2 w-full rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-xs dark:border-white/10 dark:bg-black/25"
            />
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto redora-scroll pe-1">
            {availableSurahsForSelected.map((s) => {
              const current =
                !isLive &&
                activeReciter.id === resolvedSelectedReciter.id &&
                activeSurah === s.number;
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => onPlaySelection(resolvedSelectedReciter, s.number)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition-colors ${
                    current
                      ? 'bg-emerald-600/18 font-semibold text-emerald-800 dark:text-emerald-200'
                      : 'hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <span>
                    <span className="font-mono-nums text-slate-400">{num(s.number)}. </span>
                    {isAr ? s.nameAr : s.nameEn}
                  </span>
                  <span className="font-arabic text-base">{s.nameAr}</span>
                </button>
              );
            })}
            {availableSurahsForSelected.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-500">
                {isAr ? 'لا توجد سورة مطابقة في تسجيلات هذا القارئ.' : 'No matching Surah available for this reciter.'}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
