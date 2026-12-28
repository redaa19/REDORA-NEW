import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Play,
  Pause,
  Volume2,
  Moon,
  Timer,
  Bell,
  Check,
  Download,
  RotateCcw,
  Sparkles,
  Headphones,
  SkipForward,
  X,
} from 'lucide-react';
import type {
  DownloadItem,
  PrayerName,
  PrayerStatus,
  RedoraNotification,
} from '../types/redora';
import type { PrayerScheduleItem } from '../lib/prayerTimes';
import {
  getIslandRotatingPool,
  ISLAND_ROTATION_INTERVAL_MS,
  pickNextNonRepeatingIndex,
} from '../lib/islamicLibrary';
import type { AmbientTrack } from '../lib/audio';
import type { Locale, Translations } from '../lib/i18n';

type IslandTab = 'prayer' | 'quran' | 'media' | 'focus' | 'alerts';

interface DynamicIslandProps {
  locale: Locale;
  t: Translations['island'];
  expanded: boolean;
  onToggleExpand: (next: boolean) => void;
  nextPrayer: { prayer: PrayerScheduleItem; countdown: string; shortCountdown: string };
  prayerStatuses: Record<PrayerName, PrayerStatus>;
  onMarkPrayer: (name: PrayerName, status: PrayerStatus) => void;
  adhanPlaying?: boolean;
  onPlayAdhan: () => void;
  onStopAdhan?: () => void;
  prayerTimeLabel?: string;
  isPlaying: boolean;
  currentTrack: AmbientTrack;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  quranPlaying: boolean;
  quranReciterLabel: string;
  quranSurahLabel: string;
  onToggleQuranPlay: () => void;
  focusSecondsLeft: number;
  focusRunning: boolean;
  onToggleFocus: () => void;
  onResetFocus: (minutes?: number) => void;
  notifications: RedoraNotification[];
  onMarkAllRead: () => void;
  downloads: DownloadItem[];
  smartDhikrEnabled: boolean;
  onOpenRoute: (route: 'islamic' | 'reciters' | 'checkin') => void;
}

export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  expanded,
  onToggleExpand,
  nextPrayer,
  prayerStatuses,
  onMarkPrayer,
  adhanPlaying = false,
  onPlayAdhan,
  onStopAdhan,
  prayerTimeLabel,
  isPlaying,
  currentTrack,
  onTogglePlay,
  onNextTrack,
  quranPlaying,
  quranReciterLabel,
  quranSurahLabel,
  onToggleQuranPlay,
  focusSecondsLeft,
  focusRunning,
  onToggleFocus,
  onResetFocus,
  notifications,
  onMarkAllRead,
  downloads,
  smartDhikrEnabled,
  onOpenRoute,
}) => {
  const { t } = useTranslation();
  const [tab, setTab] = useState<IslandTab>('prayer');
  const rotatingPool = React.useMemo(() => getIslandRotatingPool(), []);
  const [rotationIndex, setRotationIndex] = useState(0);
  const [dhikrCount, setDhikrCount] = useState(0);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeDownload = downloads.find((d) => d.status === 'downloading');
  const nextPrayerName = t(`prayers.${nextPrayer.prayer.name}`);
  const activeIslamicItem = rotatingPool[rotationIndex % Math.max(1, rotatingPool.length)];

  // Higher-priority Island states pause the rotating Arabic Islamic content and resume cleanly afterward.
  const hasHighPriorityState = Boolean(
    adhanPlaying || quranPlaying || activeDownload || focusRunning || isPlaying
  );

  const advanceIslamicItem = React.useCallback(() => {
    setRotationIndex((prev) => pickNextNonRepeatingIndex(prev, rotatingPool.length));
  }, [rotatingPool.length]);

  useEffect(() => {
    if (!smartDhikrEnabled || hasHighPriorityState || rotatingPool.length <= 1) return;
    const id = window.setInterval(advanceIslamicItem, ISLAND_ROTATION_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [smartDhikrEnabled, hasHighPriorityState, rotatingPool.length, advanceIslamicItem]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="relative z-40 flex flex-col items-center gap-2" style={{ perspective: '1000px' }}>
      <AnimatePresence mode="wait" initial={false}>
        {!expanded ? (
          <motion.div
            key="island-compact-stack"
            initial={{ opacity: 0.92, scale: 0.95, rotateX: 10 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0.85, scale: 0.96, rotateX: -8 }}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="flex flex-col items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => onToggleExpand(true)}
              aria-label={t('topbar.expandIsland')}
              className="glass-island glass-island-depth group flex h-9 min-w-[250px] max-w-[400px] items-center justify-between gap-4 rounded-full px-4 text-xs text-white transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              <span className="flex items-center gap-2 whitespace-nowrap shrink-0">
                {adhanPlaying ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5 animate-pulse text-[#e8cf95]" />
                    <span className="font-semibold text-[#e8cf95]">{t('adhan.arrivalTitle', { prayer: nextPrayerName })}</span>
                  </>
                ) : quranPlaying ? (
                  <>
                    <Headphones className="h-3.5 w-3.5 text-[#d4af63]" />
                    <span className="max-w-[140px] truncate">{quranSurahLabel}</span>
                  </>
                ) : activeDownload ? (
                  <>
                    <Download className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="max-w-[120px] truncate">{activeDownload.filename}</span>
                  </>
                ) : focusRunning ? (
                  <>
                    <Timer className="h-3.5 w-3.5 text-[#d4af63]" />
                    <span className="font-mono-nums font-medium text-[#e8cf95]">
                      {formatTimer(focusSecondsLeft)}
                    </span>
                  </>
                ) : isPlaying ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="max-w-[115px] truncate">
                      {t(`utilities.tracks.${currentTrack.id}.title`, { defaultValue: currentTrack.title })}
                    </span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[#d4af63]" />
                    <span className="font-medium text-white/95">{nextPrayerName}</span>
                  </>
                )}
              </span>

              <span className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-white/75">
                <span className="font-mono-nums text-[11px] text-emerald-300">
                  {adhanPlaying
                    ? '♪'
                    : quranPlaying
                    ? '♪'
                    : activeDownload
                    ? `${activeDownload.progress}%`
                    : nextPrayer.shortCountdown}
                </span>
                {unreadCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d4af63]/20 px-1 font-mono-nums text-[10px] font-semibold text-[#e8cf95]">
                    {unreadCount}
                  </span>
                )}
              </span>
            </button>

            <AnimatePresence mode="wait" initial={false}>
              {smartDhikrEnabled && !hasHighPriorityState && activeIslamicItem && (
                <motion.button
                  key={activeIslamicItem.id}
                  type="button"
                  onClick={() => onToggleExpand(true)}
                  dir="rtl"
                  lang="ar"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="glass-island w-[min(92vw,460px)] rounded-2xl px-4 py-2.5 text-right text-white transition-colors hover:border-[#d4af63]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                >
                  <div className="mb-1 flex items-center justify-between gap-3 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#e8cf95]">
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span>{activeIslamicItem.categoryLabelAr}</span>
                    </span>
                    <span className="truncate font-medium text-emerald-200/90">
                      {activeIslamicItem.referenceAr}
                      {activeIslamicItem.gradingAr ? ` · ${activeIslamicItem.gradingAr}` : ''}
                    </span>
                  </div>
                  <p className="font-arabic whitespace-normal break-words text-[15px] font-semibold leading-[1.9] text-white sm:text-[16px]">
                    {activeIslamicItem.arabic}
                  </p>
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            key="island-expanded"
            initial={{ opacity: 0, y: -10, scale: 0.92, rotateX: -14 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: -8, scale: 0.94, rotateX: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            style={{ transformOrigin: 'top center' }}
            className="glass-island glass-island-depth w-[min(94vw,490px)] rounded-[28px] p-4 text-white"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto rounded-full bg-white/[0.08] p-1 redora-scroll">
                {([
                  ['prayer', t('island.prayer')],
                  ['quran', t('island.quranAudio')],
                  ['media', t('island.media')],
                  ['focus', t('island.focus')],
                  ['alerts', unreadCount > 0 ? `${t('island.alerts')} (${unreadCount})` : t('island.alerts')],
                ] as Array<[IslandTab, string]>).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      tab === id ? 'bg-emerald-500/25 text-emerald-200' : 'text-white/65 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onToggleExpand(false)}
                aria-label={t('topbar.collapseIsland')}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/65 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {tab === 'prayer' && (
              <div className="space-y-3">
                <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-3">
                  <div>
                    <div className="text-[11px] text-white/60">{t('island.nextPrayer')}</div>
                    <div className="font-display text-xl font-semibold text-white">
                      {nextPrayerName}
                      <span className="mx-2 font-mono-nums text-sm font-normal text-[#d4af63]">
                        {prayerTimeLabel ?? nextPrayer.prayer.time12}
                      </span>
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="text-[11px] text-white/60">{t('island.countdown')}</div>
                    <div className="font-mono-nums text-lg font-medium text-emerald-300">
                      {nextPrayer.countdown}
                    </div>
                  </div>
                </div>

                {smartDhikrEnabled && activeIslamicItem && (
                  <div className="space-y-2.5 rounded-2xl bg-white/[0.06] px-3.5 py-3">
                    <div dir="rtl" lang="ar" className="text-right">
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                        <span className="flex items-center gap-1 font-semibold text-[#e8cf95]">
                          <Sparkles className="h-3 w-3 shrink-0" />
                          <span>{activeIslamicItem.categoryLabelAr}</span>
                        </span>
                        <span className="truncate font-medium text-emerald-200/90">
                          {activeIslamicItem.referenceAr}
                          {activeIslamicItem.gradingAr ? ` · ${activeIslamicItem.gradingAr}` : ''}
                        </span>
                      </div>
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.p
                          key={`expanded-${activeIslamicItem.id}`}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.35 }}
                          className="font-arabic whitespace-normal break-words text-[15.5px] font-semibold leading-[1.95] text-white"
                        >
                          {activeIslamicItem.arabic}
                        </motion.p>
                      </AnimatePresence>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                      <button
                        type="button"
                        onClick={advanceIslamicItem}
                        aria-label={t('common.next')}
                        className="flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/85 hover:bg-white/15"
                      >
                        <SkipForward className="h-3 w-3" />
                        <span>{t('common.next')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDhikrCount((c) => c + 1)}
                        className="rounded-xl bg-emerald-500/25 px-3 py-1 font-mono-nums text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0 hover:bg-emerald-500/35"
                      >
                        +1 · {dhikrCount}
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onMarkPrayer(nextPrayer.prayer.name, 'prayed')}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {prayerStatuses[nextPrayer.prayer.name] === 'prayed' ? '✓' : nextPrayerName}
                    </button>
                    {adhanPlaying ? (
                      <button
                        type="button"
                        onClick={onStopAdhan}
                        className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500"
                      >
                        {t('island.stopAdhan')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onPlayAdhan}
                        className="rounded-xl bg-white/10 px-3 py-1.5 text-xs text-white/90 hover:bg-white/15"
                      >
                        {t('island.playChime')}
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onToggleExpand(false);
                      onOpenRoute('islamic');
                    }}
                    className="text-xs text-[#d4af63] hover:underline"
                  >
                    {t('island.islamicCenter')}
                  </button>
                </div>
              </div>
            )}

            {tab === 'quran' && (
              <div className="flex items-center justify-between gap-4 py-1">
                <div className="min-w-0">
                  <div className="text-[11px] text-[#d4af63]">{t('island.nowReciting')}</div>
                  <div className="truncate font-display text-base font-semibold text-white">
                    {quranSurahLabel}
                  </div>
                  <div className="truncate text-xs text-white/65">{quranReciterLabel}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onToggleExpand(false);
                      onOpenRoute('reciters');
                    }}
                    className="rounded-xl bg-white/10 px-3 py-2 text-xs text-white/85 hover:bg-white/15"
                  >
                    {t('island.library')}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleQuranPlay}
                    aria-label={quranPlaying ? t('common.pause') : t('common.play')}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white hover:bg-emerald-400"
                  >
                    {quranPlaying ? <Pause className="h-4 w-4" /> : <Play className="ms-0.5 h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {tab === 'media' && (
              <div className="flex items-center justify-between gap-4 py-1">
                <div className="min-w-0">
                  <div className="text-[11px] text-white/55">{t('island.ambientAudio')}</div>
                  <div className="truncate font-display text-base font-semibold text-white">
                    {t(`utilities.tracks.${currentTrack.id}.title`, { defaultValue: currentTrack.title })}
                  </div>
                  <div className="truncate text-xs text-white/60">
                    {t(`utilities.tracks.${currentTrack.id}.subtitle`, { defaultValue: currentTrack.subtitle })}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={onNextTrack} className="rounded-xl bg-white/10 px-3 py-2 text-xs text-white/85">
                    {t('common.next')}
                  </button>
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? t('common.pause') : t('common.play')}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ms-0.5 h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {tab === 'focus' && (
              <div className="space-y-3 py-1">
                <div className="flex items-center justify-between">
                  <div className="font-mono-nums text-3xl font-semibold text-white">
                    {formatTimer(focusSecondsLeft)}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onToggleFocus}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-medium text-white"
                    >
                      {focusRunning ? t('common.pause') : t('common.start')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onResetFocus(25)}
                      aria-label={t('common.reset')}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-white/80"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {[15, 25, 50].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onResetFocus(m)}
                      className="rounded-lg bg-white/[0.08] px-3 py-1 font-mono-nums text-xs text-white/80"
                    >
                      {m} {t('common.min')}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onToggleExpand(false);
                      onOpenRoute('checkin');
                    }}
                    className="ms-auto text-xs text-[#d4af63] hover:underline"
                  >
                    {t('island.checkin')}
                  </button>
                </div>
              </div>
            )}

            {tab === 'alerts' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-white/60">
                  <span className="flex items-center gap-1.5">
                    <Bell className="h-3.5 w-3.5" />
                    {t('island.alerts')}
                  </span>
                  {unreadCount > 0 && (
                    <button type="button" onClick={onMarkAllRead} className="text-emerald-300 hover:underline">
                      {t('island.markAllRead')}
                    </button>
                  )}
                </div>
                <div className="max-h-40 space-y-1.5 overflow-y-auto redora-scroll">
                  {notifications.length === 0 ? (
                    <p className="py-4 text-center text-xs text-white/50">{t('island.allQuiet')}</p>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <div key={n.id} className="rounded-xl bg-white/[0.06] px-3 py-2 text-xs">
                        <div className="font-medium text-white">{n.title}</div>
                        <p className="text-white/70">{n.body}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
