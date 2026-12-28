import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Volume2, Square, Bookmark, BookmarkCheck, RotateCcw, Globe, Sunrise as SunriseIcon } from 'lucide-react';
import type {
  PrayerName,
  PrayerStatus,
  QuranBookmark,
  QuranProgress,
} from '../types/redora';
import {
  formatHijriDate,
  formatPrayerTime,
  localizeCityName,
  type PrayerScheduleItem,
  type SunriseInfo,
} from '../lib/prayerTimes';
import type { Locale, NumeralSystem } from '../lib/i18n';
import type { AdhanPlaybackStatus } from '../lib/audio';
import {
  ADHKAR_LIST,
  DUAS_LIST,
  QURAN_SURAHS,
  type QuranSurah,
} from '../lib/islamicData';
import { TiltCard3D } from '../components/Spatial3D';
import { IslamicLibraryTab } from '../components/IslamicLibraryTab';

type IslamicTab = 'prayers' | 'adhkar' | 'duas' | 'quran' | 'library';

interface IslamicViewProps {
  locale: Locale;
  numerals: NumeralSystem;
  timezone: string;
  city: string;
  method: string;
  schedule: PrayerScheduleItem[];
  sunrise: SunriseInfo;
  nextPrayer: { prayer: PrayerScheduleItem; countdown: string };
  prayerStatuses: Record<PrayerName, PrayerStatus>;
  onMarkPrayer: (name: PrayerName, status: PrayerStatus) => void;
  adhanPlaying: boolean;
  adhanStatus?: AdhanPlaybackStatus;
  onPlayAdhan: () => void;
  onStopAdhan: () => void;
  missedAlert?: { prayer: PrayerScheduleItem; dateKey: string } | null;
  onDismissMissed?: () => void;
  bookmarks: QuranBookmark[];
  onToggleBookmark: (surahNumber: number, surahName: string, ayahNumber: number) => void;
  quranProgress: QuranProgress;
  onUpdateQuranProgress: (patch: Partial<QuranProgress>) => void;
}

const QURAN_AMBIENT_IMG = '/src/assets/images/redora_quran_ambient_1798457229700.jpg';

export const IslamicView: React.FC<IslamicViewProps> = ({
  locale,
  numerals,
  timezone,
  city,
  method,
  schedule,
  sunrise,
  nextPrayer,
  prayerStatuses,
  onMarkPrayer,
  adhanPlaying,
  adhanStatus,
  onPlayAdhan,
  onStopAdhan,
  missedAlert,
  onDismissMissed,
  bookmarks,
  onToggleBookmark,
  quranProgress,
  onUpdateQuranProgress,
}) => {
  const { t } = useTranslation();
  const isAr = locale === 'ar';

  const [tab, setTab] = useState<IslamicTab>('prayers');
  const [adhkarPeriod, setAdhkarPeriod] = useState<'morning' | 'evening'>('morning');
  const [adhkarCounts, setAdhkarCounts] = useState<Record<string, number>>({});
  const [duaCategory, setDuaCategory] = useState<string>('All');

  const [selectedSurah, setSelectedSurah] = useState<QuranSurah>(QURAN_SURAHS[0]);
  const [remoteSurahNum, setRemoteSurahNum] = useState('');
  const [fetchStatusKey, setFetchStatusKey] = useState<string | null>(null);

  const visibleAdhkar = ADHKAR_LIST.filter((a) => a.period === adhkarPeriod);
  const duaCategories = ['All', 'Focus & Knowledge', 'Guidance', 'Gratitude', 'Peace', 'Protection'];
  const visibleDuas =
    duaCategory === 'All' ? DUAS_LIST : DUAS_LIST.filter((d) => d.category === duaCategory);

  const handleLoadRemoteSurah = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(remoteSurahNum);
    if (!Number.isInteger(num) || num < 1 || num > 114) {
      setFetchStatusKey('islamic.invalidSurahRange');
      return;
    }
    const local = QURAN_SURAHS.find((s) => s.number === num);
    if (local) {
      setSelectedSurah(local);
      setFetchStatusKey(null);
      return;
    }
    setFetchStatusKey('islamic.fetchingSurah');
    try {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${num}/editions/quran-uthmani,en.sahih`);
      if (!res.ok) throw new Error('Network unavailable');
      const json = await res.json();
      const ar = json?.data?.[0];
      const en = json?.data?.[1];
      if (!ar || !en) throw new Error('Unexpected response');
      setSelectedSurah({
        number: ar.number,
        nameArabic: ar.name,
        nameEnglish: ar.englishName,
        meaning: ar.englishNameTranslation,
        ayahCount: ar.numberOfAyahs,
        revelationType: ar.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
        ayahs: ar.ayahs.map((a: { numberInSurah: number; text: string }, idx: number) => ({
          numberInSurah: a.numberInSurah,
          arabic: a.text,
          translation: en.ayahs[idx]?.text ?? '',
        })),
      });
      setFetchStatusKey(null);
    } catch {
      setFetchStatusKey('islamic.surahOffline');
    }
  };

  return (
    <div className="mx-auto max-w-[1160px] space-y-5">
      {/* Tranquil Banner */}
      <TiltCard3D maxTilt={1.8} className="glass-panel relative overflow-hidden rounded-[28px]">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 lg:col-span-8">
            <div>
              <div className="text-xs text-[#9a732f] dark:text-[#d4af63]">
                {formatHijriDate(new Date(), locale, timezone, numerals)} · {localizeCityName(city, locale)} · {t(`prayers.methods.${method}`, { defaultValue: method })}
              </div>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {t('islamic.title')}
              </h1>
              <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-300">
                {t('islamic.subtitle')}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.07] pt-4 dark:border-white/[0.09]">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{t('islamic.nextPrayer')}</div>
                <div className="font-display text-xl font-semibold text-emerald-700 dark:text-emerald-400">
                  {t(`prayers.${nextPrayer.prayer.name}`, { defaultValue: nextPrayer.prayer.name })}{' '}
                  <span className="font-mono-nums text-base font-normal text-slate-600 dark:text-slate-300">
                    {formatPrayerTime(nextPrayer.prayer, timezone, locale, numerals)} · {nextPrayer.countdown}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                {adhanPlaying ? (
                  <button
                    type="button"
                    onClick={onStopAdhan}
                    aria-pressed="true"
                    className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-500"
                  >
                    <Square className="h-3.5 w-3.5" />
                    {t('adhan.stopBtn')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onPlayAdhan}
                    className="flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-600"
                  >
                    <Volume2 className="h-4 w-4" />
                    {t('adhan.previewBtn')}
                  </button>
                )}
                {adhanStatus === 'loading' && (
                  <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    {t('adhan.loadingLabel')}
                  </span>
                )}
                {adhanStatus === 'playing' && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                    {t('adhan.playingLabel')}
                  </span>
                )}
                {adhanStatus === 'blocked' && (
                  <span role="alert" className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                    {t('adhan.autoplayBlockedBody', { prayer: t(`prayers.${nextPrayer.prayer.name}`) })}
                  </span>
                )}
                {adhanStatus === 'error' && (
                  <span role="alert" className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                    {t('adhan.playbackError')}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="relative hidden min-h-[200px] bg-gradient-to-br from-emerald-950 to-stone-900 lg:col-span-4 lg:block">
            <img
              src={QURAN_AMBIENT_IMG}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-black/25" />
          </div>
        </div>
      </TiltCard3D>

      {/* Sub-navigation tabs */}
      <div className="flex w-fit flex-wrap items-center gap-1 rounded-2xl bg-black/[0.05] p-1 dark:bg-white/[0.06]">
        {(['prayers', 'adhkar', 'duas', 'quran', 'library'] as IslamicTab[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === id
                ? 'bg-white text-slate-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {t(`islamic.tabs.${id}`)}
          </button>
        ))}
      </div>

      {missedAlert && (
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs">
          <div>
            <div className="font-semibold text-amber-900 dark:text-amber-200">
              {t('adhan.missedBannerTitle', {
                prayer: t(`prayers.${missedAlert.prayer.name}`),
                time: formatPrayerTime(missedAlert.prayer, timezone, locale, numerals),
              })}
            </div>
            <div className="text-amber-800/80 dark:text-amber-200/80">{t('adhan.missedBannerBody')}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPlayAdhan}
              className="rounded-lg bg-emerald-700 px-3 py-1.5 font-medium text-white"
            >
              {t('adhan.playNow')}
            </button>
            <button
              type="button"
              onClick={() => {
                onMarkPrayer(missedAlert.prayer.name, 'prayed');
                onDismissMissed?.();
              }}
              className="rounded-lg bg-black/10 px-3 py-1.5 font-medium dark:bg-white/10"
            >
              {t('adhan.markPrayed')}
            </button>
            <button
              type="button"
              onClick={onDismissMissed}
              className="text-slate-500 hover:underline"
            >
              {t('adhan.dismiss')}
            </button>
          </div>
        </div>
      )}

      {tab === 'prayers' && (
        <TiltCard3D maxTilt={1.6} className="glass-panel rounded-[26px] p-6">
          <div className="mb-3 flex items-center justify-between rounded-2xl bg-amber-500/[0.08] px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
            <span className="flex items-center gap-2 font-medium">
              <SunriseIcon className="h-4 w-4 text-[#b48a3e] dark:text-[#d4af63]" />
              {t('prayers.sunrise')}
            </span>
            <span className="font-mono-nums font-semibold">
              {formatPrayerTime(sunrise, timezone, locale, numerals)}
            </span>
          </div>
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {schedule.map((p) => {
              const st = prayerStatuses[p.name];
              return (
                <div key={p.name} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <div className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {t(`prayers.${p.name}`, { defaultValue: p.name })}
                    </div>
                    <div className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                      {formatPrayerTime(p, timezone, locale, numerals)} ({formatPrayerTime(p, timezone, locale, numerals, true)})
                    </div>
                  </div>
                  <div className="flex items-center gap-1 rounded-xl bg-black/[0.045] p-1 dark:bg-white/[0.06]">
                    {(['prayed', 'late', 'missed', 'pending'] as PrayerStatus[]).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => onMarkPrayer(p.name, option)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                          st === option
                            ? option === 'prayed'
                              ? 'bg-emerald-600 text-white'
                              : option === 'late'
                              ? 'bg-[#b48a3e] text-white'
                              : option === 'missed'
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-600 text-white'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {t(`prayers.status.${option}`)}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </TiltCard3D>
      )}

      {tab === 'adhkar' && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            {(['morning', 'evening'] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setAdhkarPeriod(period)}
                className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
                  adhkarPeriod === period
                    ? 'bg-emerald-700 text-white'
                    : 'glass-panel text-slate-700 dark:text-slate-200'
                }`}
              >
                {t(period === 'morning' ? 'islamic.morningAdhkar' : 'islamic.eveningAdhkar')}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleAdhkar.map((entry) => {
              const count = adhkarCounts[entry.id] ?? 0;
              const done = count >= entry.targetCount;
              return (
                <TiltCard3D key={entry.id} maxTilt={2.2} className="glass-panel flex flex-col justify-between rounded-[26px] p-5">
                  <div>
                    {!isAr && (
                      <div className="text-xs text-[#9a732f] dark:text-[#d4af63]">{entry.title}</div>
                    )}
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic mt-3 text-right text-2xl leading-[2.1] text-slate-900 dark:text-white"
                    >
                      {entry.arabic}
                    </p>
                    {!isAr && (
                      <>
                        <p className="mt-2 text-xs italic text-slate-500 dark:text-slate-400">
                          {entry.transliteration}
                        </p>
                        <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                          {entry.translation}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
                    <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400" dir="ltr">
                      {count} / {entry.targetCount}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={t('islamic.resetCounter')}
                        onClick={() => setAdhkarCounts((p) => ({ ...p, [entry.id]: 0 }))}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAdhkarCounts((p) => ({
                            ...p,
                            [entry.id]: Math.min(entry.targetCount, (p[entry.id] ?? 0) + 1),
                          }))
                        }
                        className={`rounded-xl px-4 py-1.5 text-xs font-medium text-white transition-colors ${
                          done ? 'bg-[#b48a3e]' : 'bg-emerald-700 hover:bg-emerald-600'
                        }`}
                      >
                        {done ? t('islamic.completed') : t('islamic.countPlus')}
                      </button>
                    </div>
                  </div>
                </TiltCard3D>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'duas' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {duaCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setDuaCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                  duaCategory === cat
                    ? 'bg-emerald-700 text-white'
                    : 'glass-panel text-slate-700 dark:text-slate-200'
                }`}
              >
                {t(`islamic.duaCategories.${cat}`, { defaultValue: cat })}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleDuas.map((dua) => (
              <TiltCard3D key={dua.id} maxTilt={2.2} className="glass-panel rounded-[26px] p-5">
                <div className="text-xs text-[#9a732f] dark:text-[#d4af63]">
                  {t(`islamic.duaCategories.${dua.category}`, { defaultValue: dua.category })}
                  {!isAr && ` · ${dua.reference}`}
                </div>
                {!isAr && (
                  <h3 className="mt-1 font-display text-base font-semibold">{dua.title}</h3>
                )}
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic mt-3 text-right text-2xl leading-[2.1] text-slate-900 dark:text-white"
                >
                  {dua.arabic}
                </p>
                {!isAr && (
                  <>
                    <p className="mt-2 text-xs italic text-slate-500 dark:text-slate-400">
                      {dua.transliteration}
                    </p>
                    <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">{dua.translation}</p>
                  </>
                )}
              </TiltCard3D>
            ))}
          </div>
        </section>
      )}

      {tab === 'quran' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <aside className="glass-panel space-y-4 rounded-[26px] p-5 lg:col-span-4">
            <div>
              <h2 className="font-display text-sm font-semibold">{t('islamic.readingProgress')}</h2>
              <div className="mt-2 flex items-end justify-between">
                <span className="font-mono-nums text-2xl font-semibold text-emerald-700 dark:text-emerald-400">
                  {quranProgress.pages_read}
                  <span className="text-xs font-normal text-slate-500"> / 604 {t('islamic.pagesUnit')}</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateQuranProgress({ pages_read: Math.min(604, quranProgress.pages_read + 1) })
                  }
                  className="rounded-xl bg-emerald-700 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-600"
                >
                  {t('islamic.plusOnePage')}
                </button>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div
                  className="h-full bg-emerald-600"
                  style={{ width: `${Math.min(100, (quranProgress.pages_read / 604) * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('islamic.builtInSurahs')}</div>
              {QURAN_SURAHS.map((s) => (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => setSelectedSurah(s)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-start text-xs transition-colors ${
                    selectedSurah.number === s.number
                      ? 'bg-emerald-600/15 font-medium text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                      : 'hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <span>
                    <span className="font-mono-nums text-slate-400">{s.number}. </span>
                    {isAr ? s.nameArabic : s.nameEnglish}
                  </span>
                  <span className="font-arabic text-base">{isAr ? s.nameEnglish : s.nameArabic}</span>
                </button>
              ))}
            </div>

            <form onSubmit={handleLoadRemoteSurah} className="space-y-2 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Globe className="h-3.5 w-3.5" />
                <span>{t('islamic.loadSurahTitle')}</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={114}
                  value={remoteSurahNum}
                  onChange={(e) => setRemoteSurahNum(e.target.value)}
                  placeholder={t('islamic.placeholderSurah')}
                  className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white/60 px-3 py-1.5 font-mono-nums text-xs dark:border-white/10 dark:bg-black/25"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-black/[0.08] px-3 py-1.5 text-xs font-medium hover:bg-black/[0.12] dark:bg-white/[0.1]"
                >
                  {t('islamic.loadBtn')}
                </button>
              </div>
              {fetchStatusKey && <p className="text-[11px] text-slate-500">{t(fetchStatusKey)}</p>}
            </form>

            {bookmarks.length > 0 && (
              <div className="space-y-1.5 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('islamic.bookmarks')}</div>
                {bookmarks.map((bm) => (
                  <div key={bm.id} className="text-xs text-slate-700 dark:text-slate-300">
                    {bm.surah_name} · {t('islamic.ayahPrefix')} {bm.ayah_number}
                  </div>
                ))}
              </div>
            )}
          </aside>

          <section className="glass-panel rounded-[26px] p-6 lg:col-span-8">
            <div className="mb-5 flex items-end justify-between border-b border-black/[0.07] pb-4 dark:border-white/[0.09]">
              <div>
                <div className="text-xs text-[#9a732f] dark:text-[#d4af63]">
                  {t('islamic.surahPrefix')} {selectedSurah.number} ·{' '}
                  {selectedSurah.revelationType === 'Medinan'
                    ? t('islamic.revelationMedinan')
                    : t('islamic.revelationMeccan')}{' '}
                  · {selectedSurah.ayahCount} {t('quran.versesLabel')}
                </div>
                <h2 className="mt-1 font-display text-2xl font-semibold">
                  {isAr ? selectedSurah.nameArabic : selectedSurah.nameEnglish}{' '}
                  {!isAr && (
                    <span className="text-sm font-normal text-slate-500">({selectedSurah.meaning})</span>
                  )}
                </h2>
              </div>
              <div className="font-arabic text-3xl text-emerald-700 dark:text-emerald-400">
                {selectedSurah.nameArabic}
              </div>
            </div>

            <div className="space-y-5">
              {selectedSurah.ayahs.map((ayah) => {
                const isBookmarked = bookmarks.some(
                  (b) => b.surah_number === selectedSurah.number && b.ayah_number === ayah.numberInSurah
                );
                return (
                  <div
                    key={ayah.numberInSurah}
                    className="border-b border-black/[0.05] pb-4 last:border-b-0 dark:border-white/[0.06]"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono-nums text-xs text-slate-400" dir="ltr">
                        {selectedSurah.number}:{ayah.numberInSurah}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleBookmark(
                            selectedSurah.number,
                            isAr ? selectedSurah.nameArabic : selectedSurah.nameEnglish,
                            ayah.numberInSurah
                          )
                        }
                        aria-label={t('islamic.bookmarkVerse')}
                        className="text-slate-400 hover:text-[#b48a3e] dark:hover:text-[#d4af63]"
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="h-4 w-4 text-[#b48a3e] dark:text-[#d4af63]" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <p
                      dir="rtl"
                      className="font-arabic text-right text-2xl leading-[2.2] text-slate-900 dark:text-white"
                    >
                      {ayah.arabic}
                    </p>
                    {!isAr && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {ayah.translation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {tab === 'library' && <IslamicLibraryTab locale={locale} numerals={numerals} />}
    </div>
  );
};
