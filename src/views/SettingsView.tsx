import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Monitor, Trash2, Check } from 'lucide-react';
import {
  REDORA_THEMES,
  type ArabicFontChoice,
  type IslandPosition,
  type ThemeId,
} from '../lib/themes';
import { clearQuranCache } from '../lib/quranCatalog';
import type { Locale, NumeralSystem, Translations } from '../lib/i18n';
import type { UserProfile, WorkspacePreferences } from '../types/redora';
import type { AdhanVoiceEntry } from '../lib/adhanCatalog';
import type { AdhanPlaybackState } from '../lib/audio';
import { AdhanSettingsPanel } from '../components/AdhanSettingsPanel';
import { TiltCard3D } from '../components/Spatial3D';

export interface ExtendedSettings {
  locale: Locale;
  numerals: NumeralSystem;
  arabicFont: ArabicFontChoice;
  themeId: ThemeId;
  islandPosition: IslandPosition;
  customAccent: string;
  eyeRestReminders: boolean;
  quranReminders: boolean;
  launchAtStartup: boolean;
  minimizeToTray: boolean;
}

interface SettingsViewProps {
  t: Translations['settings'];
  themeMode: 'dark' | 'light';
  onToggleThemeMode: () => void;
  ext: ExtendedSettings;
  onUpdateExt: (patch: Partial<ExtendedSettings>) => void;
  profile: UserProfile;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  prefs: WorkspacePreferences;
  onUpdatePrefs: (patch: Partial<WorkspacePreferences>) => void;
  customVoices: AdhanVoiceEntry[];
  adhanPlayback: AdhanPlaybackState;
  onCustomVoicesChange: (next: AdhanVoiceEntry[]) => void;
  onPreviewVoice: (voiceId: string) => void;
  onStopAdhan: () => void;
  onUnlockAudio: () => Promise<boolean>;
}

const ARABIC_FONTS: ArabicFontChoice[] = [
  'IBM Plex Sans Arabic',
  'Cairo',
  'Tajawal',
  'Noto Sans Arabic',
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  themeMode,
  onToggleThemeMode,
  ext,
  onUpdateExt,
  profile,
  onUpdateProfile,
  prefs,
  onUpdatePrefs,
  customVoices,
  adhanPlayback,
  onCustomVoicesChange,
  onPreviewVoice,
  onStopAdhan,
  onUnlockAudio,
}) => {
  const { t } = useTranslation();
  const [cacheMessage, setCacheMessage] = useState<string | null>(null);

  const toggleRow = (label: string, value: boolean, onChange: () => void) => (
    <button
      type="button"
      onClick={onChange}
      className="flex w-full items-center justify-between rounded-2xl bg-black/[0.035] px-4 py-3 text-start text-sm transition-colors hover:bg-black/[0.07] dark:bg-white/[0.045] dark:hover:bg-white/[0.08]"
    >
      <span>{label}</span>
      <span
        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
          value ? 'accent-btn' : 'bg-black/10 text-slate-600 dark:bg-white/10 dark:text-slate-300'
        }`}
      >
        {value ? t('common.on') : t('common.off')}
      </span>
    </button>
  );

  return (
    <div className="mx-auto max-w-[1160px] space-y-5">
      <section className="glass-panel rounded-[28px] p-6">
        <h1 className="font-display text-2xl font-semibold">{t('settings.title')}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('settings.subtitle')}</p>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <TiltCard3D maxTilt={1.6} className="glass-panel rounded-[28px] p-6 lg:col-span-6 space-y-4">
          <h2 className="font-display text-base font-semibold">{t('settings.language')}</h2>
          <div className="grid grid-cols-2 gap-2">
            {([
              ['ar', ext.locale === 'ar' ? 'العربية (من اليمين لليسار)' : 'Arabic (RTL)'],
              ['en', ext.locale === 'ar' ? 'الإنجليزية (من اليسار لليمين)' : 'English (LTR)'],
            ] as Array<[Locale, string]>).map(([loc, label]) => (
              <button
                key={loc}
                type="button"
                onClick={() => onUpdateExt({ locale: loc })}
                className={`rounded-2xl py-3 text-sm font-medium transition-colors ${
                  ext.locale === loc ? 'accent-btn' : 'bg-black/[0.05] dark:bg-white/[0.07]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <label className="space-y-1.5 text-xs font-medium">
              <span className="text-slate-500 dark:text-slate-400">{t('settings.numerals')}</span>
              <select
                value={ext.numerals}
                onChange={(e) => onUpdateExt({ numerals: e.target.value as NumeralSystem })}
                className="w-full rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-black/30"
              >
                <option value="western">{t('settings.westernNumerals')}</option>
                <option value="arabic">{t('settings.arabicNumerals')}</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-medium">
              <span className="text-slate-500 dark:text-slate-400">{t('settings.arabicFont')}</span>
              <select
                value={ext.arabicFont}
                onChange={(e) => onUpdateExt({ arabicFont: e.target.value as ArabicFontChoice })}
                className="w-full rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-black/30"
              >
                {ARABIC_FONTS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <label className="space-y-1.5 text-xs font-medium">
              <span className="text-slate-500 dark:text-slate-400">{t('settings.islandPosition')}</span>
              <select
                value={ext.islandPosition}
                onChange={(e) => onUpdateExt({ islandPosition: e.target.value as IslandPosition })}
                className="w-full rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-black/30"
              >
                <option value="top-center">{t('settings.islandTopCenter')}</option>
                <option value="top-left">{t('settings.islandTopLeft')}</option>
                <option value="top-right">{t('settings.islandTopRight')}</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-medium">
              <span className="text-slate-500 dark:text-slate-400">{t('settings.accentColor')}</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={ext.customAccent || '#10b981'}
                  onChange={(e) => onUpdateExt({ customAccent: e.target.value })}
                  className="h-9 w-12 cursor-pointer rounded-lg border border-black/10 bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => onUpdateExt({ customAccent: '' })}
                  className="text-xs text-slate-500 hover:underline"
                >
                  {t('common.reset')}
                </button>
              </div>
            </label>
          </div>

          <label className="block space-y-1 pt-2 text-xs">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>{t('settings.transparency')}</span>
              <span className="font-mono-nums">{Math.round(prefs.wallpaperOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.35}
              max={1}
              step={0.05}
              value={prefs.wallpaperOpacity}
              onChange={(e) => onUpdatePrefs({ wallpaperOpacity: parseFloat(e.target.value) })}
              className="w-full accent-emerald-600"
            />
          </label>
        </TiltCard3D>

        <TiltCard3D maxTilt={1.6} className="glass-panel rounded-[28px] p-6 lg:col-span-6 space-y-2.5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">{t('settings.reminders')}</h2>
            <button
              type="button"
              onClick={onToggleThemeMode}
              className="rounded-xl bg-black/[0.06] px-3 py-1.5 text-xs font-medium dark:bg-white/[0.1]"
            >
              {themeMode === 'dark' ? t('common.dark') : t('common.light')}
            </button>
          </div>
          {toggleRow(t('settings.adhanToggle'), prefs.adhanEnabled, () => onUpdatePrefs({ adhanEnabled: !prefs.adhanEnabled }))}
          {toggleRow(t('settings.dhikrToggle'), prefs.smartDhikrEnabled, () => onUpdatePrefs({ smartDhikrEnabled: !prefs.smartDhikrEnabled }))}
          {toggleRow(t('settings.waterToggle'), prefs.waterRemindersEnabled, () => onUpdatePrefs({ waterRemindersEnabled: !prefs.waterRemindersEnabled }))}
          {toggleRow(t('settings.studyToggle'), prefs.studyRemindersEnabled, () => onUpdatePrefs({ studyRemindersEnabled: !prefs.studyRemindersEnabled }))}
          {toggleRow(t('settings.eyeRestToggle'), ext.eyeRestReminders, () => onUpdateExt({ eyeRestReminders: !ext.eyeRestReminders }))}
          {toggleRow(t('settings.quranReminderToggle'), ext.quranReminders, () => onUpdateExt({ quranReminders: !ext.quranReminders }))}
        </TiltCard3D>
      </div>

      <AdhanSettingsPanel
        locale={ext.locale}
        profile={profile}
        prefs={prefs}
        customVoices={customVoices}
        adhanPlayback={adhanPlayback}
        onUpdatePrefs={onUpdatePrefs}
        onUpdateProfile={onUpdateProfile}
        onCustomVoicesChange={onCustomVoicesChange}
        onPreviewVoice={onPreviewVoice}
        onStopAdhan={onStopAdhan}
        onUnlockAudio={onUnlockAudio}
      />

      <TiltCard3D maxTilt={1.4} className="glass-panel rounded-[28px] p-6 space-y-4">
        <h2 className="font-display text-base font-semibold">{t('settings.themesTitle')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {REDORA_THEMES.map((theme) => {
            const active = ext.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onUpdateExt({ themeId: theme.id })}
                className={`flex flex-col items-start gap-2.5 rounded-2xl p-3 text-start transition-transform hover:scale-[1.02] ${
                  active ? 'ring-2 ring-emerald-500 bg-emerald-600/12' : 'bg-black/[0.04] dark:bg-white/[0.05]'
                }`}
              >
                <div
                  className="flex h-12 w-full items-center justify-end gap-1.5 rounded-xl p-2"
                  style={{ background: theme.bgPreview }}
                >
                  <span className="h-4 w-4 rounded-full" style={{ backgroundColor: theme.primary }} />
                  <span className="h-4 w-4 rounded-full" style={{ backgroundColor: theme.secondary }} />
                </div>
                <div className="flex w-full items-center justify-between text-xs font-medium">
                  <span className="truncate">{ext.locale === 'ar' ? theme.nameAr : theme.nameEn}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />}
                </div>
              </button>
            );
          })}
        </div>
      </TiltCard3D>

      <TiltCard3D maxTilt={1.6} className="glass-panel rounded-[28px] p-6 space-y-3">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold">
          <Monitor className="h-4 w-4 text-[#b48a3e] dark:text-[#d4af63]" />
          {t('settings.windowsDesktop')}
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {toggleRow(t('settings.launchAtStartup'), ext.launchAtStartup, () => onUpdateExt({ launchAtStartup: !ext.launchAtStartup }))}
          {toggleRow(t('settings.minimizeToTray'), ext.minimizeToTray, () => onUpdateExt({ minimizeToTray: !ext.minimizeToTray }))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.07] pt-4 text-xs dark:border-white/[0.08]">
          <span className="text-slate-500 dark:text-slate-400">{t('settings.tauriHint')}</span>
          <div className="flex items-center gap-3">
            {cacheMessage && <span className="text-emerald-600 dark:text-emerald-400">{cacheMessage}</span>}
            <button
              type="button"
              onClick={() => {
                clearQuranCache();
                setCacheMessage(t('settings.cacheCleared'));
                window.setTimeout(() => setCacheMessage(null), 2500);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-rose-600/15 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-600/25 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t('settings.clearCache')}
            </button>
          </div>
        </div>
      </TiltCard3D>
    </div>
  );
};
