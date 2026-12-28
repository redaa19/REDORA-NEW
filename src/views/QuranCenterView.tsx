import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Search,
  Moon,
  Sun,
  Play,
  History,
  Minus,
  Plus,
} from 'lucide-react';
import {
  ALL_SURAHS,
  ALL_JUZ,
  getCachedJson,
  setCachedJson,
  type SurahMeta,
} from '../lib/quranCatalog';
import { formatNum, normalizeArabic, type Locale, type NumeralSystem, type Translations } from '../lib/i18n';
import type { QuranBookmark, QuranProgress } from '../types/redora';
import { QURAN_SURAHS } from '../lib/islamicData';

interface FetchedAyah {
  numberInSurah: number;
  text: string;
  translation?: string;
  surahNumber?: number;
  surahName?: string;
}

type QuranTab = 'mushaf' | 'surahs' | 'juz' | 'bookmarks' | 'history';

interface QuranCenterViewProps {
  locale: Locale;
  numerals: NumeralSystem;
  t: Translations['quran'];
  bookmarks: QuranBookmark[];
  quranProgress: QuranProgress;
  readingHistory: Array<{ surahNumber: number; page: number; timestamp: string }>;
  onToggleBookmark: (surahNumber: number, surahName: string, ayahNumber: number) => void;
  onUpdateProgress: (patch: Partial<QuranProgress>) => void;
  onAddHistory: (surahNumber: number, page: number) => void;
  onPlaySurahRecitation: (surahNumber: number) => void;
}

export const QuranCenterView: React.FC<QuranCenterViewProps> = ({
  locale,
  numerals,
  t,
  bookmarks,
  quranProgress,
  readingHistory,
  onToggleBookmark,
  onUpdateProgress,
  onAddHistory,
  onPlaySurahRecitation,
}) => {
  const [tab, setTab] = useState<QuranTab>('mushaf');
  const [mode, setMode] = useState<'page' | 'surah'>('page');
  const [currentPage, setCurrentPage] = useState(Math.max(1, Math.min(604, quranProgress.last_ayah_number > 0 ? ALL_SURAHS.find((s) => s.number === quranProgress.last_surah_number)?.startPage ?? 1 : 1)));
  const [currentSurah, setCurrentSurah] = useState<number>(quranProgress.last_surah_number || 1);
  const [ayahs, setAyahs] = useState<FetchedAyah[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorNote, setErrorNote] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [pageJump, setPageJump] = useState('');
  const [fontSize, setFontSize] = useState(28);
  const [nightReading, setNightReading] = useState(false);
  const [showTranslation, setShowTranslation] = useState(locale === 'en');

  const num = (n: number | string) => formatNum(n, numerals);

  // Fetch verified Uthmani text from AlQuran Cloud API with offline caching
  useEffect(() => {
    let active = true;
    const cacheKey = mode === 'page' ? `page_${currentPage}` : `surah_${currentSurah}`;
    const cached = getCachedJson<FetchedAyah[]>(cacheKey);
    if (cached && cached.length > 0) {
      setAyahs(cached);
      setErrorNote(null);
      return;
    }

    const load = async () => {
      setLoading(true);
      setErrorNote(null);
      try {
        if (mode === 'page') {
          const res = await fetch(`https://api.alquran.cloud/v1/page/${currentPage}/quran-uthmani`);
          if (!res.ok) throw new Error('network');
          const json = await res.json();
          const list: FetchedAyah[] = (json?.data?.ayahs ?? []).map(
            (a: { numberInSurah: number; text: string; surah?: { number: number; name: string } }) => ({
              numberInSurah: a.numberInSurah,
              text: a.text,
              surahNumber: a.surah?.number,
              surahName: a.surah?.name,
            })
          );
          if (!active) return;
          setAyahs(list);
          setCachedJson(cacheKey, list);
        } else {
          const res = await fetch(
            `https://api.alquran.cloud/v1/surah/${currentSurah}/editions/quran-uthmani,en.sahih`
          );
          if (!res.ok) throw new Error('network');
          const json = await res.json();
          const ar = json?.data?.[0]?.ayahs ?? [];
          const en = json?.data?.[1]?.ayahs ?? [];
          const list: FetchedAyah[] = ar.map(
            (a: { numberInSurah: number; text: string }, idx: number) => ({
              numberInSurah: a.numberInSurah,
              text: a.text,
              translation: en[idx]?.text ?? '',
              surahNumber: currentSurah,
            })
          );
          if (!active) return;
          setAyahs(list);
          setCachedJson(cacheKey, list);
        }
      } catch {
        if (!active) return;
        const offlineSurah = QURAN_SURAHS.find((s) => s.number === currentSurah) ?? QURAN_SURAHS[0];
        setAyahs(
          offlineSurah.ayahs.map((a) => ({
            numberInSurah: a.numberInSurah,
            text: a.arabic,
            translation: a.translation,
            surahNumber: offlineSurah.number,
            surahName: offlineSurah.nameArabic,
          }))
        );
        setErrorNote(
          locale === 'ar'
            ? 'تعذّر الاتصال بخادم القرآن الآن — تم عرض النص المحفوظ محلياً.'
            : 'Offline or blocked network — displaying built-in verified Surah.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [mode, currentPage, currentSurah, locale]);

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabic(query);
    if (!q) return ALL_SURAHS;
    return ALL_SURAHS.filter(
      (s) =>
        normalizeArabic(s.nameAr).includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.meaningEn.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [query]);

  const activeSurahMeta: SurahMeta =
    ALL_SURAHS.find((s) => s.number === currentSurah) ?? ALL_SURAHS[0];

  const openSurah = (surahNum: number) => {
    const meta = ALL_SURAHS.find((s) => s.number === surahNum) ?? ALL_SURAHS[0];
    setCurrentSurah(surahNum);
    setCurrentPage(meta.startPage);
    setMode('surah');
    setTab('mushaf');
    onUpdateProgress({ last_surah_number: surahNum });
    onAddHistory(surahNum, meta.startPage);
  };

  const openPage = (pageNum: number) => {
    const safe = Math.max(1, Math.min(604, pageNum));
    setCurrentPage(safe);
    setMode('page');
    setTab('mushaf');
    const surahOnPage = [...ALL_SURAHS].reverse().find((s) => s.startPage <= safe);
    if (surahOnPage) {
      setCurrentSurah(surahOnPage.number);
      onUpdateProgress({ last_surah_number: surahOnPage.number });
      onAddHistory(surahOnPage.number, safe);
    }
  };

  const goalPct = Math.min(100, Math.round((quranProgress.pages_read / 604) * 100));

  return (
    <div className="mx-auto max-w-[1200px] space-y-5">
      {/* Header, 3D Mushaf Cover & Progress */}
      <section className="glass-panel rounded-[28px] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <div className="mushaf-cover-3d hidden h-24 w-[70px] shrink-0 flex-col items-center justify-between rounded-r-lg rounded-l-sm bg-gradient-to-br from-[#0f3d2e] via-[#09281e] to-[#051711] p-2 text-center sm:flex">
              <div className="h-px w-8 bg-[#d4af63]/60" />
              <span className="font-ruqaa text-base leading-none text-[#e7cb8a]">المصحف</span>
              <span className="font-mono-nums text-[9px] text-[#d4af63]/80">{num(currentPage)}</span>
              <div className="h-px w-8 bg-[#d4af63]/60" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight">{t.title}</h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.subtitle}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-sm">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.readingGoal}: </span>
              <span className="font-mono-nums font-semibold text-emerald-700 dark:text-emerald-400">
                {num(quranProgress.pages_read)} / {num(604)}
              </span>
              <span className="ms-2 text-xs text-slate-500">({num(goalPct)}%)</span>
            </div>
            <button
              type="button"
              onClick={() => onUpdateProgress({ pages_read: Math.min(604, quranProgress.pages_read + 1) })}
              className="accent-btn rounded-xl px-4 py-2 text-xs font-medium whitespace-nowrap"
            >
              {t.markPageRead}
            </button>
          </div>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
          <div
            className="h-full transition-all"
            style={{ width: `${goalPct}%`, backgroundColor: 'var(--accent-primary)' }}
          />
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-black/[0.05] p-1 w-fit dark:bg-white/[0.06]">
        {([
          ['mushaf', t.mushafTab],
          ['surahs', t.surahsTab],
          ['juz', t.juzTab],
          ['bookmarks', `${t.bookmarksTab} (${num(bookmarks.length)})`],
          ['history', t.historyTab],
        ] as Array<[QuranTab, string]>).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === id
                ? 'bg-white text-slate-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Mushaf & Surah Reader */}
      {tab === 'mushaf' && (
        <section className="space-y-4">
          {/* Reader Toolbar */}
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-xl bg-black/[0.05] p-1 dark:bg-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setMode('page')}
                  className={`rounded-lg px-3 py-1 text-xs font-medium ${mode === 'page' ? 'bg-white text-slate-900 dark:bg-emerald-600 dark:text-white' : 'text-slate-500'}`}
                >
                  {t.pageLabel} {num(currentPage)}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('surah')}
                  className={`rounded-lg px-3 py-1 text-xs font-medium ${mode === 'surah' ? 'bg-white text-slate-900 dark:bg-emerald-600 dark:text-white' : 'text-slate-500'}`}
                >
                  {locale === 'ar' ? activeSurahMeta.nameAr : activeSurahMeta.nameEn}
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const p = Number(pageJump);
                  if (Number.isInteger(p) && p >= 1 && p <= 604) {
                    openPage(p);
                    setPageJump('');
                  }
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="number"
                  min={1}
                  max={604}
                  value={pageJump}
                  onChange={(e) => setPageJump(e.target.value)}
                  placeholder={`${num(1)}–${num(604)}`}
                  className="w-20 rounded-xl border border-black/10 bg-white/70 px-2.5 py-1.5 font-mono-nums text-xs dark:border-white/10 dark:bg-black/30"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-black/[0.07] px-2.5 py-1.5 text-xs font-medium dark:bg-white/[0.1]"
                >
                  {t.loadSurahBtn}
                </button>
              </form>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onPlaySurahRecitation(currentSurah)}
                className="accent-btn flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium"
              >
                <Play className="h-3.5 w-3.5" />
                {locale === 'ar' ? 'استماع للسورة' : 'Listen'}
              </button>

              <div className="flex items-center gap-1 rounded-xl bg-black/[0.05] px-1.5 py-1 dark:bg-white/[0.07]">
                <button type="button" aria-label={locale === 'ar' ? 'تصغير الخط' : 'Decrease font'} onClick={() => setFontSize((f) => Math.max(18, f - 2))} className="p-1">
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono-nums px-1 text-xs">{num(fontSize)}</span>
                <button type="button" aria-label={locale === 'ar' ? 'تكبير الخط' : 'Increase font'} onClick={() => setFontSize((f) => Math.min(44, f + 2))} className="p-1">
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {mode === 'surah' && (
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium ${showTranslation ? 'bg-emerald-600/20 text-emerald-700 dark:text-emerald-300' : 'bg-black/[0.05] dark:bg-white/[0.07]'}`}
                >
                  {t.showTranslation}
                </button>
              )}

              <button
                type="button"
                onClick={() => setNightReading((v) => !v)}
                aria-label={t.nightMode}
                className="rounded-xl bg-black/[0.05] p-2 dark:bg-white/[0.07]"
              >
                {nightReading ? <Sun className="h-3.5 w-3.5 text-[#d4af63]" /> : <Moon className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {errorNote && (
            <div className="rounded-2xl bg-[#b48a3e]/15 px-4 py-2.5 text-xs text-[#7c5c20] dark:text-[#ebd093]">
              {errorNote}
            </div>
          )}

          {/* Authentic Folio Display with dignified page-turn transition */}
          <div style={{ perspective: '1600px' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${mode}-${mode === 'page' ? currentPage : currentSurah}`}
                initial={{ opacity: 0, rotateY: locale === 'ar' ? -7 : 7, scale: 0.99 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: locale === 'ar' ? 7 : -7, scale: 0.99 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className={`mushaf-folio rounded-[28px] px-6 py-8 transition-colors sm:px-10 ${
                  nightReading
                    ? 'bg-[#090d0b] text-[#ede7d7]'
                    : 'bg-[#fcf8ef] text-[#17211d] dark:bg-[#0e1512] dark:text-[#f2ecdd]'
                }`}
              >
            <div className="mb-6 flex items-center justify-between border-b border-[#b48a3e]/30 pb-3 text-xs">
              <span>
                {t.juzLabel} {num(activeSurahMeta.juz)}
              </span>
              <span className="font-ruqaa text-2xl text-[#9a732f] dark:text-[#d4af63]">
                {activeSurahMeta.nameAr}
              </span>
              <span className="font-mono-nums">
                {t.pageLabel} {num(currentPage)} / {num(604)}
              </span>
            </div>

            {loading ? (
              <div className="py-20 text-center text-sm opacity-65">
                {locale === 'ar' ? 'جارٍ تحميل النص العثماني الموثق...' : 'Loading verified Uthmani script...'}
              </div>
            ) : mode === 'page' ? (
              <div dir="rtl" className="font-arabic text-justify leading-[2.35]" style={{ fontSize: `${fontSize}px` }}>
                {ayahs.map((a, idx) => (
                  <span key={`${a.surahNumber}-${a.numberInSurah}-${idx}`} className="inline">
                    {a.text}{' '}
                    <button
                      type="button"
                      onClick={() =>
                        onToggleBookmark(
                          a.surahNumber ?? currentSurah,
                          activeSurahMeta.nameEn,
                          a.numberInSurah
                        )
                      }
                      title={locale === 'ar' ? 'حفظ علامة' : 'Bookmark ayah'}
                      className="mx-1 inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-[#b48a3e]/45 px-1.5 font-mono-nums text-[12px] text-[#9a732f] hover:bg-[#b48a3e]/15 dark:text-[#d4af63]"
                    >
                      {num(a.numberInSurah)}
                    </button>{' '}
                  </span>
                ))}
              </div>
            ) : (
              <div className="space-y-5">
                {ayahs.map((a) => {
                  const marked = bookmarks.some(
                    (b) => b.surah_number === currentSurah && b.ayah_number === a.numberInSurah
                  );
                  return (
                    <div key={a.numberInSurah} className="border-b border-[#b48a3e]/15 pb-4 last:border-b-0">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="font-mono-nums text-xs text-[#9a732f] dark:text-[#d4af63]">
                          {num(currentSurah)}:{num(a.numberInSurah)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleBookmark(currentSurah, activeSurahMeta.nameEn, a.numberInSurah)
                          }
                          aria-label={locale === 'ar' ? 'تبديل العلامة المرجعية' : 'Toggle bookmark'}
                        >
                          {marked ? (
                            <BookmarkCheck className="h-4 w-4 text-[#b48a3e] dark:text-[#d4af63]" />
                          ) : (
                            <Bookmark className="h-4 w-4 opacity-45 hover:opacity-100" />
                          )}
                        </button>
                      </div>
                      <p dir="rtl" className="font-arabic text-right leading-[2.25]" style={{ fontSize: `${fontSize}px` }}>
                        {a.text}
                      </p>
                      {showTranslation && a.translation && (
                        <p className="mt-2 text-sm leading-relaxed opacity-80">{a.translation}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Page Navigation */}
            <div className="mt-8 flex items-center justify-between border-t border-[#b48a3e]/30 pt-4">
              <button
                type="button"
                onClick={() => (mode === 'page' ? openPage(currentPage - 1) : openSurah(Math.max(1, currentSurah - 1)))}
                className="flex items-center gap-1.5 rounded-xl bg-[#b48a3e]/15 px-4 py-2 text-xs font-medium text-[#7c5c20] hover:bg-[#b48a3e]/25 dark:text-[#e5c57f]"
              >
                <ChevronLeft className="h-4 w-4" />
                {mode === 'page' ? `${t.pageLabel} ${num(Math.max(1, currentPage - 1))}` : 'Prev Surah'}
              </button>
              <button
                type="button"
                onClick={() => (mode === 'page' ? openPage(currentPage + 1) : openSurah(Math.min(114, currentSurah + 1)))}
                className="flex items-center gap-1.5 rounded-xl bg-[#b48a3e]/15 px-4 py-2 text-xs font-medium text-[#7c5c20] hover:bg-[#b48a3e]/25 dark:text-[#e5c57f]"
              >
                {mode === 'page' ? `${t.pageLabel} ${num(Math.min(604, currentPage + 1))}` : 'Next Surah'}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
            {t.mushafApiNote}
          </p>
        </section>
      )}

      {/* 114 Surahs Grid */}
      {tab === 'surahs' && (
        <section className="glass-panel rounded-[28px] p-5 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-black/10 bg-white/70 py-2.5 pe-4 ps-10 text-sm dark:border-white/10 dark:bg-black/25"
            />
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSurahs.map((s) => (
              <div
                key={s.number}
                className="flex items-center justify-between gap-2 rounded-2xl bg-black/[0.035] p-3.5 transition-colors hover:bg-emerald-600/12 dark:bg-white/[0.045] dark:hover:bg-emerald-500/15"
              >
                <button
                  type="button"
                  onClick={() => openSurah(s.number)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-start"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#b48a3e]/15 font-mono-nums text-xs font-semibold text-[#9a732f] dark:text-[#d4af63]">
                    {num(s.number)}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{s.nameEn}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {num(s.ayahs)} {t.versesLabel} · {t.pageLabel} {num(s.startPage)}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-arabic text-xl text-emerald-700 dark:text-emerald-400">
                    {s.nameAr}
                  </span>
                  <button
                    type="button"
                    aria-label={locale === 'ar' ? `تشغيل ${s.nameAr}` : `Play ${s.nameEn}`}
                    onClick={() => onPlaySurahRecitation(s.number)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-600/20 hover:text-emerald-600"
                  >
                    <Play className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 30 Juz Index */}
      {tab === 'juz' && (
        <section className="glass-panel rounded-[28px] p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_JUZ.map((j) => (
              <button
                key={j.number}
                type="button"
                onClick={() => openPage(j.startPage)}
                className="flex items-center justify-between rounded-2xl bg-black/[0.04] p-4 text-start transition-colors hover:bg-emerald-600/12 dark:bg-white/[0.05] dark:hover:bg-emerald-500/15"
              >
                <div>
                  <div className="font-display text-sm font-semibold">
                    {locale === 'ar' ? j.nameAr : j.nameEn}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {t.pageLabel} {num(j.startPage)} · Surah {num(j.startSurah)}:{num(j.startAyah)}
                  </div>
                </div>
                <BookOpen className="h-4 w-4 text-[#b48a3e] dark:text-[#d4af63]" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Bookmarks */}
      {tab === 'bookmarks' && (
        <section className="glass-panel rounded-[28px] p-6">
          {bookmarks.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              {locale === 'ar' ? 'لا توجد علامات مرجعية بعد.' : 'No bookmarks yet. Tap any verse number to save it.'}
            </p>
          ) : (
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {bookmarks.map((bm) => (
                <div key={bm.id} className="flex items-center justify-between py-3">
                  <button
                    type="button"
                    onClick={() => openSurah(bm.surah_number)}
                    className="text-start"
                  >
                    <div className="text-sm font-semibold">
                      {bm.surah_name} · Ayah {num(bm.ayah_number)}
                    </div>
                    {bm.note && <div className="text-xs text-slate-500">{bm.note}</div>}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(bm.surah_number, bm.surah_name, bm.ayah_number)}
                    className="text-xs text-rose-500 hover:underline"
                  >
                    {locale === 'ar' ? 'إزالة' : 'Remove'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Reading History */}
      {tab === 'history' && (
        <section className="glass-panel rounded-[28px] p-6">
          {readingHistory.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              {locale === 'ar' ? 'سيظهر سجل قراءتك هنا.' : 'Your recent reading sessions will appear here.'}
            </p>
          ) : (
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {readingHistory.map((h, i) => {
                const sMeta = ALL_SURAHS.find((s) => s.number === h.surahNumber);
                return (
                  <button
                    key={`${h.surahNumber}-${i}`}
                    type="button"
                    onClick={() => openPage(h.page)}
                    className="flex w-full items-center justify-between py-3 text-start text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <History className="h-4 w-4 text-slate-400" />
                      {sMeta ? (locale === 'ar' ? sMeta.nameAr : sMeta.nameEn) : `Surah ${h.surahNumber}`}
                    </span>
                    <span className="font-mono-nums text-xs text-slate-500">
                      {t.pageLabel} {num(h.page)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
