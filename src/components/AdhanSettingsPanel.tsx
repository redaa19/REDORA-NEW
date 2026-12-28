import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Volume2,
  Square,
  Upload,
  Trash2,
  Bell,
  ShieldCheck,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import type {
  AsrMethod,
  HighLatitudeRuleId,
  PrayerName,
  UserProfile,
  WorkspacePreferences,
} from '../types/redora';
import {
  BUILTIN_ADHAN_VOICES,
  DEFAULT_REAL_ADHAN_ID,
  formatFileSize,
  saveCustomAdhanFile,
  deleteCustomAdhanVoice,
  type AdhanVoiceEntry,
} from '../lib/adhanCatalog';
import { PRAYER_ORDER, DEFAULT_PRAYER_ADJUSTMENTS, resolveProfileTimezone } from '../lib/prayerTimes';
import type { AdhanPlaybackState } from '../lib/audio';
import type { Locale } from '../lib/i18n';
import { TiltCard3D } from './Spatial3D';

interface AdhanSettingsPanelProps {
  locale: Locale;
  profile: UserProfile;
  prefs: WorkspacePreferences;
  customVoices: AdhanVoiceEntry[];
  adhanPlayback: AdhanPlaybackState;
  onUpdatePrefs: (patch: Partial<WorkspacePreferences>) => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onCustomVoicesChange: (next: AdhanVoiceEntry[]) => void;
  onPreviewVoice: (voiceId: string) => void;
  onStopAdhan: () => void;
  onUnlockAudio: () => Promise<boolean>;
}

export const AdhanSettingsPanel: React.FC<AdhanSettingsPanelProps> = ({
  locale,
  profile,
  prefs,
  customVoices,
  adhanPlayback,
  onUpdatePrefs,
  onUpdateProfile,
  onCustomVoicesChange,
  onPreviewVoice,
  onStopAdhan,
  onUnlockAudio,
}) => {
  const { t } = useTranslation();
  const isAr = locale === 'ar';
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadLabel, setUploadLabel] = useState('');
  const [uploadFajr, setUploadFajr] = useState(true);
  const [uploadMsg, setUploadMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'unlocked' | 'blocked'>('idle');
  const [notifStatus, setNotifStatus] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const allVoices = [...BUILTIN_ADHAN_VOICES, ...customVoices];
  const fajrVoices = allVoices.filter((v) => v.supportsFajr);
  const selectedVoice = allVoices.find((v) => v.id === prefs.adhanVoiceId) ?? BUILTIN_ADHAN_VOICES[0];
  const selectedFajrVoice =
    prefs.fajrAdhanVoiceId === 'same'
      ? selectedVoice
      : allVoices.find((v) => v.id === prefs.fajrAdhanVoiceId) ?? selectedVoice;
  const usingSynthOnly =
    selectedVoice?.sourceType === 'builtin-synth' ||
    selectedFajrVoice?.sourceType === 'builtin-synth';
  const isPlaying = adhanPlayback.status === 'playing' || adhanPlayback.status === 'loading';
  const activeTimezone = resolveProfileTimezone(profile);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadMsg(null);
    try {
      const saved = await saveCustomAdhanFile(file, {
        label: uploadLabel.trim() || undefined,
        supportsFajr: uploadFajr,
      });
      onCustomVoicesChange([saved, ...customVoices]);
      setUploadLabel('');
      setUploadMsg({ ok: true, text: t('adhan.uploadSuccess', { name: saved.nameEn }) });
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      const key =
        code === 'invalidType'
          ? 'adhan.uploadInvalidType'
          : code === 'tooLarge'
          ? 'adhan.uploadTooLarge'
          : code === 'emptyFile'
          ? 'adhan.uploadEmpty'
          : 'adhan.uploadError';
      setUploadMsg({ ok: false, text: t(key) });
    }
  };

  const handleDeleteVoice = async (id: string) => {
    if (adhanPlayback.voiceId === id) onStopAdhan();
    try {
      await deleteCustomAdhanVoice(id);
      const next = customVoices.filter((v) => v.id !== id);
      onCustomVoicesChange(next);
      const patch: Partial<WorkspacePreferences> = {};
      if (prefs.adhanVoiceId === id) patch.adhanVoiceId = DEFAULT_REAL_ADHAN_ID;
      if (prefs.fajrAdhanVoiceId === id) patch.fajrAdhanVoiceId = 'same';
      if (Object.keys(patch).length > 0) onUpdatePrefs(patch);
    } catch {
      // ignore delete error
    }
  };

  const handleEnablePermissions = async () => {
    const audioOk = await onUnlockAudio();
    setAudioStatus(audioOk ? 'unlocked' : 'blocked');
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        const res = await Notification.requestPermission();
        setNotifStatus(res);
      } catch {
        setNotifStatus('denied');
      }
    } else if (typeof Notification !== 'undefined') {
      setNotifStatus(Notification.permission);
    }
  };

  const handleOffsetChange = (prayer: PrayerName, raw: string) => {
    const num = Number(raw);
    const clamped = Number.isFinite(num) ? Math.max(-60, Math.min(60, Math.round(num))) : 0;
    onUpdatePrefs({
      prayerAdjustments: {
        ...prefs.prayerAdjustments,
        [prayer]: clamped,
      },
    });
  };

  return (
    <TiltCard3D maxTilt={1.2} className="glass-panel rounded-[28px] p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
            <Volume2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            {t('adhan.sectionTitle')}
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-slate-600 dark:text-slate-300">
            {t('adhan.sectionSubtitle')}
          </p>
          <p className="mt-1 text-[11px] text-[#9a732f] dark:text-[#d4af63]">
            {t('prayers.timezone')}: <span className="font-mono-nums" dir="ltr">{activeTimezone}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onUpdatePrefs({ adhanEnabled: !prefs.adhanEnabled })}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            prefs.adhanEnabled
              ? 'accent-btn'
              : 'bg-black/10 text-slate-600 dark:bg-white/10 dark:text-slate-300'
          }`}
        >
          {t('adhan.enableGlobal')}: {prefs.adhanEnabled ? t('common.on') : t('common.off')}
        </button>
      </div>

      {prefs.doNotDisturb && (
        <div className="rounded-2xl bg-amber-500/12 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
          {t('adhan.dndActiveNote')}
        </div>
      )}

      {/* Per-prayer toggles */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {t('adhan.perPrayerTitle')}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {PRAYER_ORDER.map((prayer) => {
            const on = prefs.adhanPerPrayer?.[prayer] ?? true;
            return (
              <button
                key={prayer}
                type="button"
                disabled={!prefs.adhanEnabled}
                onClick={() =>
                  onUpdatePrefs({
                    adhanPerPrayer: {
                      ...prefs.adhanPerPrayer,
                      [prayer]: !on,
                    },
                  })
                }
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium transition-colors disabled:opacity-45 ${
                  on
                    ? 'bg-emerald-600/15 text-emerald-900 ring-1 ring-emerald-500/35 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : 'bg-black/[0.04] text-slate-500 dark:bg-white/[0.05] dark:text-slate-400'
                }`}
              >
                <span>{t(`prayers.${prayer}`)}</span>
                <span className="text-[10px]">{on ? t('common.on') : t('common.off')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Voice selector, Fajr voice, Volume & Preview */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <label className="space-y-1.5 text-xs font-medium md:col-span-4">
          <span className="text-slate-600 dark:text-slate-300">{t('adhan.voiceLabel')}</span>
          <select
            value={prefs.adhanVoiceId}
            onChange={(e) => onUpdatePrefs({ adhanVoiceId: e.target.value })}
            className="w-full rounded-xl border border-black/10 bg-white/75 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/30"
          >
            {allVoices.map((v) => (
              <option key={v.id} value={v.id}>
                {isAr ? v.nameAr : v.nameEn}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 text-xs font-medium md:col-span-4">
          <span className="text-slate-600 dark:text-slate-300">{t('adhan.fajrVoiceLabel')}</span>
          <select
            value={prefs.fajrAdhanVoiceId}
            onChange={(e) => onUpdatePrefs({ fajrAdhanVoiceId: e.target.value })}
            className="w-full rounded-xl border border-black/10 bg-white/75 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/30"
          >
            <option value="same">{t('adhan.sameAsDefault')}</option>
            {fajrVoices.map((v) => (
              <option key={v.id} value={v.id}>
                {isAr ? v.nameAr : v.nameEn}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col justify-between space-y-1.5 md:col-span-4">
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>{t('adhan.volumeLabel')}</span>
            <span className="font-mono-nums">{Math.round((prefs.adhanVolume ?? 0.7) * 100)}%</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={prefs.adhanVolume ?? 0.7}
              onChange={(e) => onUpdatePrefs({ adhanVolume: parseFloat(e.target.value) })}
              className="flex-1 accent-emerald-600"
            />
            {isPlaying ? (
              <button
                type="button"
                onClick={onStopAdhan}
                className="flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-medium text-white hover:bg-rose-500"
              >
                <Square className="h-3 w-3" />
                {t('adhan.stopBtn')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onPreviewVoice(prefs.adhanVoiceId)}
                className="flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-600"
              >
                <Volume2 className="h-3.5 w-3.5" />
                {t('adhan.previewBtn')}
              </button>
            )}
          </div>
        </div>
      </div>

      {adhanPlayback.status === 'loading' && (
        <p className="text-xs text-emerald-700 dark:text-emerald-300">{t('adhan.loadingLabel')}</p>
      )}
      {adhanPlayback.status === 'playing' && (
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{t('adhan.playingLabel')}</p>
      )}
      {adhanPlayback.status === 'blocked' && (
        <p className="text-xs text-amber-700 dark:text-amber-300">{t('adhan.autoplayBlockedBody', { prayer: t('prayers.Dhuhr') })}</p>
      )}
      {adhanPlayback.status === 'error' && (
        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {t('adhan.playbackError')}
        </p>
      )}

      {usingSynthOnly && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
          <p className="font-semibold">{t('adhan.noFullRecordingTitle')}</p>
          <p className="mt-0.5 opacity-85">{t('adhan.noFullRecordingBody')}</p>
        </div>
      )}

      {/* Calculation School & High-Latitude Rule */}
      <div className="grid grid-cols-1 gap-4 border-t border-black/[0.06] pt-4 md:grid-cols-2 dark:border-white/[0.08]">
        <label className="space-y-1.5 text-xs font-medium">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <Sliders className="h-3.5 w-3.5" />
            {t('prayers.asrSchool.label')}
          </span>
          <select
            value={profile.asr_method ?? 'Shafi'}
            onChange={(e) => onUpdateProfile({ asr_method: e.target.value as AsrMethod })}
            className="w-full rounded-xl border border-black/10 bg-white/75 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/30"
          >
            <option value="Shafi">{t('prayers.asrSchool.Shafi')}</option>
            <option value="Hanafi">{t('prayers.asrSchool.Hanafi')}</option>
          </select>
        </label>

        <label className="space-y-1.5 text-xs font-medium">
          <span className="text-slate-600 dark:text-slate-300">{t('prayers.highLatitude.label')}</span>
          <select
            value={prefs.highLatitudeRule ?? 'TwilightAngle'}
            onChange={(e) => onUpdatePrefs({ highLatitudeRule: e.target.value as HighLatitudeRuleId })}
            className="w-full rounded-xl border border-black/10 bg-white/75 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/30"
          >
            <option value="SeventhOfTheNight">{t('prayers.highLatitude.SeventhOfTheNight')}</option>
            <option value="MiddleOfTheNight">{t('prayers.highLatitude.MiddleOfTheNight')}</option>
            <option value="TwilightAngle">{t('prayers.highLatitude.TwilightAngle')}</option>
          </select>
        </label>
      </div>

      {/* Per-prayer minute adjustments */}
      <div className="space-y-2 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {t('adhan.offsetsTitle')}
          </span>
          <button
            type="button"
            onClick={() => onUpdatePrefs({ prayerAdjustments: { ...DEFAULT_PRAYER_ADJUSTMENTS } })}
            className="flex items-center gap-1 text-[11px] text-slate-500 hover:underline dark:text-slate-400"
          >
            <RotateCcw className="h-3 w-3" />
            {t('adhan.resetOffsets')}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {PRAYER_ORDER.map((prayer) => (
            <label key={prayer} className="space-y-1 text-xs">
              <span className="block text-slate-500 dark:text-slate-400">{t(`prayers.${prayer}`)}</span>
              <input
                type="number"
                min={-60}
                max={60}
                value={prefs.prayerAdjustments?.[prayer] ?? 0}
                onChange={(e) => handleOffsetChange(prayer, e.target.value)}
                dir="ltr"
                className="w-full rounded-xl border border-black/10 bg-white/70 px-3 py-1.5 font-mono-nums text-xs dark:border-white/10 dark:bg-black/25"
              />
            </label>
          ))}
        </div>
      </div>

      {/* User-uploadable local audio recordings (IndexedDB) */}
      <div className="space-y-3 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
            <Upload className="h-4 w-4 text-[#b48a3e] dark:text-[#d4af63]" />
            {t('adhan.uploadTitle')}
          </h3>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{t('adhan.uploadHint')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={uploadLabel}
            onChange={(e) => setUploadLabel(e.target.value)}
            placeholder={t('adhan.uploadLabelPlaceholder')}
            className="min-w-[180px] flex-1 rounded-xl border border-black/10 bg-white/75 px-3 py-2 text-xs dark:border-white/10 dark:bg-black/30"
          />
          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={uploadFajr}
              onChange={(e) => setUploadFajr(e.target.checked)}
              className="h-3.5 w-3.5 accent-emerald-600"
            />
            <span>{t('adhan.uploadFajrCheck')}</span>
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/x-m4a,audio/aac,audio/webm,.mp3,.wav,.ogg,.m4a,.aac,.webm"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-xl bg-black/[0.08] px-3.5 py-2 text-xs font-medium hover:bg-black/[0.14] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
          >
            <Upload className="h-3.5 w-3.5" />
            {t('adhan.uploadBtn')}
          </button>
        </div>

        {uploadMsg && (
          <p className={`text-xs ${uploadMsg.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'}`}>
            {uploadMsg.text}
          </p>
        )}

        {customVoices.length === 0 ? (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('adhan.noCustomYet')}</p>
        ) : (
          <div className="space-y-1.5">
            {customVoices.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-black/[0.04] px-3.5 py-2 text-xs dark:bg-white/[0.05]"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium">{v.nameEn}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {v.fileName} · {formatFileSize(v.sizeBytes)}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => (adhanPlayback.voiceId === v.id && isPlaying ? onStopAdhan() : onPreviewVoice(v.id))}
                    className="rounded-lg bg-emerald-600/15 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
                  >
                    {adhanPlayback.voiceId === v.id && isPlaying ? t('adhan.stopBtn') : t('common.play')}
                  </button>
                  <button
                    type="button"
                    aria-label={t('adhan.deleteVoice')}
                    onClick={() => void handleDeleteVoice(v.id)}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b48a3e] dark:text-[#d4af63]" />
          <span>{t('adhan.licenseNote')}</span>
        </p>
      </div>

      {/* Browser Audio & Notifications Onboarding */}
      <div className="space-y-3 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
              <Bell className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              {t('adhan.permissionsTitle')}
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {t('adhan.notifPermission', { status: notifStatus })}
              {audioStatus === 'unlocked' ? ` · ${t('adhan.audioUnlocked')}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleEnablePermissions()}
            className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-600"
          >
            {t('adhan.unlockBtn')}
          </button>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={prefs.adhanUseBrowserNotifications ?? true}
            onChange={(e) => onUpdatePrefs({ adhanUseBrowserNotifications: e.target.checked })}
            className="h-3.5 w-3.5 accent-emerald-600"
          />
          <span>{t('adhan.useBrowserNotifs')}</span>
        </label>

        <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          {t('adhan.audioBlockedHint')}
        </p>
      </div>
    </TiltCard3D>
  );
};
