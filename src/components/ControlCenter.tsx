import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, BellOff, Volume2, Droplets, BookOpen, Sparkles, Pause, Play, X } from 'lucide-react';
import type { WorkspacePreferences } from '../types/redora';
import type { AmbientTrack } from '../lib/audio';

interface ControlCenterProps {
  open: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  preferences: WorkspacePreferences;
  onUpdatePrefs: (patch: Partial<WorkspacePreferences>) => void;
  isPlaying: boolean;
  currentTrack: AmbientTrack;
  onTogglePlay: () => void;
  supabaseConfigured: boolean;
  isSignedIn: boolean;
  onOpenAccount: () => void;
}

export const ControlCenter: React.FC<ControlCenterProps> = ({
  open,
  onClose,
  theme,
  onToggleTheme,
  preferences,
  onUpdatePrefs,
  isPlaying,
  currentTrack,
  onTogglePlay,
  supabaseConfigured,
  isSignedIn,
  onOpenAccount,
}) => {
  const { t } = useTranslation();

  const toggleBtnClass = (active: boolean) =>
    `flex items-center justify-between gap-2 rounded-2xl px-3.5 py-3 text-start text-xs font-medium transition-colors ${
      active
        ? 'bg-emerald-600 text-white dark:bg-emerald-500/90'
        : 'bg-black/[0.05] text-slate-800 hover:bg-black/[0.09] dark:bg-white/[0.07] dark:text-slate-200 dark:hover:bg-white/[0.11]'
    }`;

  return (
    <AnimatePresence>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={onClose} aria-hidden="true" />
          <motion.aside
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            className="glass-elevated fixed top-14 end-4 z-50 w-[min(92vw,340px)] rounded-[24px] p-4 text-slate-900 dark:text-slate-100"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold">{t('controlCenter.title')}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('controlCenter.close')}
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={onToggleTheme} className={toggleBtnClass(theme === 'light')}>
                <span className="flex items-center gap-2">
                  {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  {theme === 'dark' ? t('controlCenter.dark') : t('controlCenter.light')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onUpdatePrefs({ doNotDisturb: !preferences.doNotDisturb })}
                className={toggleBtnClass(preferences.doNotDisturb)}
              >
                <span className="flex items-center gap-2">
                  <BellOff className="h-4 w-4" />
                  {t('controlCenter.focusDnd')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onUpdatePrefs({ adhanEnabled: !preferences.adhanEnabled })}
                className={toggleBtnClass(preferences.adhanEnabled)}
              >
                <span className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4" />
                  {t('controlCenter.adhan')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onUpdatePrefs({ smartDhikrEnabled: !preferences.smartDhikrEnabled })}
                className={toggleBtnClass(preferences.smartDhikrEnabled)}
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  {t('controlCenter.dhikr')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onUpdatePrefs({ waterRemindersEnabled: !preferences.waterRemindersEnabled })}
                className={toggleBtnClass(preferences.waterRemindersEnabled)}
              >
                <span className="flex items-center gap-2">
                  <Droplets className="h-4 w-4" />
                  {t('controlCenter.water')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onUpdatePrefs({ studyRemindersEnabled: !preferences.studyRemindersEnabled })}
                className={toggleBtnClass(preferences.studyRemindersEnabled)}
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  {t('controlCenter.study')}
                </span>
              </button>
            </div>

            <div className="mt-3 space-y-3 rounded-2xl bg-black/[0.04] p-3 dark:bg-white/[0.05]">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t('controlCenter.ambientAudio')}
                  </div>
                  <div className="truncate text-xs font-medium">
                    {t(`utilities.tracks.${currentTrack.id}.title`, { defaultValue: currentTrack.title })}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? t('common.pause') : t('common.play')}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white hover:bg-emerald-500"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="ms-0.5 h-3.5 w-3.5" />}
                </button>
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{t('controlCenter.volume')}</span>
                  <span className="font-mono-nums">{Math.round(preferences.volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={preferences.volume}
                  onChange={(e) => onUpdatePrefs({ volume: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{t('controlCenter.wallpaperDepth')}</span>
                  <span className="font-mono-nums">{Math.round(preferences.wallpaperOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.35}
                  max={1}
                  step={0.05}
                  value={preferences.wallpaperOpacity}
                  onChange={(e) => onUpdatePrefs({ wallpaperOpacity: parseFloat(e.target.value) })}
                  className="w-full accent-[#b48a3e] dark:accent-[#d4af63]"
                />
              </label>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-black/[0.07] pt-3 text-xs dark:border-white/[0.08]">
              <span className="text-slate-600 dark:text-slate-400">
                {supabaseConfigured && isSignedIn
                  ? t('controlCenter.cloudActive')
                  : supabaseConfigured
                  ? t('controlCenter.signInToSync')
                  : t('controlCenter.localMode')}
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAccount();
                }}
                className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
              >
                {t('controlCenter.account')}
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
