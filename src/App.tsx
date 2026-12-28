import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import type { Session } from '@supabase/supabase-js';
import { format } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { SlidersHorizontal, Sun, Moon, UserCircle2, Languages, Volume2, BellRing, X } from 'lucide-react';

import type {
  DailyCheckin,
  GoalHorizon,
  PrayerName,
  PrayerStatus,
  ShelfItem,
  Task,
  UserProfile,
  WorkspacePreferences,
  WorkspaceState,
} from './types/redora';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { loadWorkspace, saveWorkspace } from './lib/storage';
import {
  calculateDailyPrayerBundle,
  calculateNextDayFajr,
  formatPrayerTime,
  getDatePartsInTimezone,
  getNextPrayer,
  PRAYER_ORDER,
  resolveProfileTimezone,
  type PrayerScheduleItem,
} from './lib/prayerTimes';
import {
  AMBIENT_TRACKS,
  adhanPlayer,
  audioEngine,
  type AdhanPlaybackState,
  type AmbientTrack,
} from './lib/audio';
import {
  BUILTIN_ADHAN_VOICES,
  DEFAULT_REAL_ADHAN_ID,
  isRealAdhanVoice,
  listCustomAdhanVoices,
  type AdhanVoiceEntry,
} from './lib/adhanCatalog';
import {
  evaluateAdhanTick,
  loadFiredLedger,
  markPrayerFired,
  saveFiredLedger,
  type FiredLedger,
} from './lib/adhanScheduler';
import { TRANSLATIONS } from './lib/i18n';
import { syncI18nLanguage } from './lib/i18nConfig';
import {
  buildSurahAudioUrl,
  getDefaultSurahForReciter,
  loadActiveCatalog,
  pickDefaultReciter,
  refreshCatalogFromUpstream,
  resetCatalogToBundled,
  type QuranCatalogSnapshot,
  type RadioStation,
  type Reciter,
} from './lib/reciters';
import { ALL_SURAHS } from './lib/quranCatalog';

import { DynamicIsland } from './components/DynamicIsland';
import { Dock, type ExtendedRoute } from './components/Dock';
import { ControlCenter } from './components/ControlCenter';
import { SpatialBackdrop } from './components/Spatial3D';

import { DesktopView } from './views/DesktopView';
import { CheckinView } from './views/CheckinView';
import { TasksView } from './views/TasksView';
import { HabitsView } from './views/HabitsView';
import { GoalsView } from './views/GoalsView';
import { AnalyticsView } from './views/AnalyticsView';
import { IslamicView } from './views/IslamicView';
import { QuranCenterView } from './views/QuranCenterView';
import { RecitersView } from './views/RecitersView';
import { AdhkarView } from './views/AdhkarView';
import { DuasView } from './views/DuasView';
import { UtilitiesView } from './views/UtilitiesView';
import { SettingsView, type ExtendedSettings } from './views/SettingsView';
import { AccountView } from './views/AccountView';

const WALLPAPER_DARK = '/src/assets/images/redora_wallpaper_dark_1798457229432.jpg';
const WALLPAPER_LIGHT = '/src/assets/images/redora_wallpaper_light_1798457229230.jpg';

const DEFAULT_EXT: ExtendedSettings = {
  locale: 'en',
  numerals: 'western',
  arabicFont: 'IBM Plex Sans Arabic',
  themeId: 'obsidian',
  islandPosition: 'top-center',
  customAccent: '',
  eyeRestReminders: true,
  quranReminders: true,
  launchAtStartup: false,
  minimizeToTray: true,
};

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const scopeKey = session?.user?.id ?? 'local-user';
  const [state, setState] = useState<WorkspaceState>(() => loadWorkspace('local-user'));
  const [route, setRoute] = useState<ExtendedRoute>('desktop');

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('redora_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [ext, setExt] = useState<ExtendedSettings>(() => {
    const saved = loadJson<Partial<ExtendedSettings>>('redora_ext_settings_v1', {});
    const autoArabic =
      !saved.locale && typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ar');
    return {
      ...DEFAULT_EXT,
      ...saved,
      locale: saved.locale ?? (autoArabic ? 'ar' : 'en'),
    };
  });

  const [islandExpanded, setIslandExpanded] = useState(false);
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  // Ambient Web Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const currentTrack = useMemo(
    () => AMBIENT_TRACKS.find((t) => t.id === state.preferences.selectedTrackId) ?? AMBIENT_TRACKS[0],
    [state.preferences.selectedTrackId]
  );

  // Quran Audio Catalog & Reciter Engine (single persistent HTML5 Audio element)
  const quranAudioRef = useRef<HTMLAudioElement | null>(null);
  const [quranCatalog, setQuranCatalog] = useState<QuranCatalogSnapshot>(() => loadActiveCatalog());
  const [isRefreshingCatalog, setIsRefreshingCatalog] = useState(false);
  const [catalogNotice, setCatalogNotice] = useState<string | null>(null);
  const [playbackMode, setPlaybackMode] = useState<'surah' | 'live'>('surah');
  const [activeReciter, setActiveReciter] = useState<Reciter>(() => pickDefaultReciter(loadActiveCatalog().reciters));
  const [activeStation, setActiveStation] = useState<RadioStation | null>(null);
  const [activeSurah, setActiveSurah] = useState<number>(1);
  const [quranPlaying, setQuranPlaying] = useState(false);
  const [quranProgress, setQuranProgress] = useState(0);
  const [quranDuration, setQuranDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [repeatSurah, setRepeatSurah] = useState(false);
  const [sleepMinutes, setSleepMinutes] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Spiritual collections & history (persisted locally)
  const [favReciters, setFavReciters] = useState<string[]>(() => loadJson('redora_fav_reciters_v1', ['mishary-alafasi', 'mahmoud-khalil-alhussary']));
  const [recentlyPlayed, setRecentlyPlayed] = useState<Array<{ reciterId: string; surahNumber: number; timestamp: string }>>(() =>
    loadJson('redora_recent_reciters_v1', [])
  );
  const [readingHistory, setReadingHistory] = useState<Array<{ surahNumber: number; page: number; timestamp: string }>>(() =>
    loadJson('redora_quran_history_v1', [])
  );
  const [adhkarCounts, setAdhkarCounts] = useState<Record<string, number>>(() => loadJson('redora_adhkar_counts_v1', {}));
  const [adhkarFavs, setAdhkarFavs] = useState<string[]>(() => loadJson('redora_adhkar_favs_v1', []));
  const [customDhikr, setCustomDhikr] = useState<Array<{ id: string; arabic: string; target: number }>>(() =>
    loadJson('redora_custom_dhikr_v1', [])
  );
  const [duaFavs, setDuaFavs] = useState<string[]>(() => loadJson('redora_dua_favs_v1', []));

  // Focus timer state
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);

  // Adhan audio & scheduler state
  const [customVoices, setCustomVoices] = useState<AdhanVoiceEntry[]>([]);
  const [adhanPlayback, setAdhanPlayback] = useState<AdhanPlaybackState>(() => adhanPlayer.getState());
  const [missedAlert, setMissedAlert] = useState<{ prayer: PrayerScheduleItem; dateKey: string } | null>(null);
  const [blockedAlert, setBlockedAlert] = useState<{ prayer: PrayerScheduleItem } | null>(null);
  const firedLedgerRef = useRef<FiredLedger>(loadFiredLedger('local-user'));
  const resumeAfterAdhanRef = useRef<{ quran: boolean; ambient: boolean }>({ quran: false, ambient: false });
  const prevAdhanStatusRef = useRef<AdhanPlaybackState['status']>('idle');
  const currentTrackRef = useRef<AmbientTrack>(currentTrack);
  const volumeRef = useRef<number>(state.preferences.volume);
  currentTrackRef.current = currentTrack;
  volumeRef.current = state.preferences.volume;

  const { t: tI18n } = useTranslation();
  const t = TRANSLATIONS[ext.locale];

  // Sync theme, themeId, custom accent, RTL/LTR direction, i18next locale & Arabic font on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.setAttribute('data-theme', ext.themeId);
    root.setAttribute('lang', ext.locale);
    root.setAttribute('dir', ext.locale === 'ar' ? 'rtl' : 'ltr');
    syncI18nLanguage(ext.locale);
    root.style.setProperty('--font-arabic-ui', `'${ext.arabicFont}', 'Cairo', 'Tajawal', sans-serif`);
    if (ext.customAccent) {
      root.style.setProperty('--accent-primary', ext.customAccent);
    } else {
      root.style.removeProperty('--accent-primary');
    }
    localStorage.setItem('redora_theme', theme);
    localStorage.setItem('redora_ext_settings_v1', JSON.stringify(ext));
  }, [theme, ext]);

  // Persist spiritual collections
  useEffect(() => localStorage.setItem('redora_fav_reciters_v1', JSON.stringify(favReciters)), [favReciters]);
  useEffect(() => localStorage.setItem('redora_recent_reciters_v1', JSON.stringify(recentlyPlayed)), [recentlyPlayed]);
  useEffect(() => localStorage.setItem('redora_quran_history_v1', JSON.stringify(readingHistory)), [readingHistory]);
  useEffect(() => localStorage.setItem('redora_adhkar_counts_v1', JSON.stringify(adhkarCounts)), [adhkarCounts]);
  useEffect(() => localStorage.setItem('redora_adhkar_favs_v1', JSON.stringify(adhkarFavs)), [adhkarFavs]);
  useEffect(() => localStorage.setItem('redora_custom_dhikr_v1', JSON.stringify(customDhikr)), [customDhikr]);
  useEffect(() => localStorage.setItem('redora_dua_favs_v1', JSON.stringify(duaFavs)), [duaFavs]);

  // Sleep timer for Quran recitation
  useEffect(() => {
    if (!sleepMinutes || !quranPlaying) return;
    const id = window.setTimeout(() => {
      quranAudioRef.current?.pause();
      setQuranPlaying(false);
      setSleepMinutes(null);
    }, sleepMinutes * 60 * 1000);
    return () => window.clearTimeout(id);
  }, [sleepMinutes, quranPlaying]);

  // Keep HTML5 audio speed & volume synced
  useEffect(() => {
    if (quranAudioRef.current) {
      quranAudioRef.current.playbackRate = playbackSpeed;
      quranAudioRef.current.volume = Math.max(0, Math.min(1, state.preferences.volume));
    }
    audioEngine.setVolume(state.preferences.volume);
  }, [playbackSpeed, state.preferences.volume]);

  // Keep dedicated Adhan player volume synced
  useEffect(() => {
    adhanPlayer.setVolume(state.preferences.adhanVolume ?? 0.75);
  }, [state.preferences.adhanVolume]);

  // Load user-uploaded IndexedDB Adhan recordings & subscribe to Adhan playback state
  useEffect(() => {
    let active = true;
    void listCustomAdhanVoices().then((rows) => {
      if (active) setCustomVoices(rows);
    });
    const unsubscribe = adhanPlayer.subscribe((next) => {
      if (!active) return;
      const prev = prevAdhanStatusRef.current;
      prevAdhanStatusRef.current = next.status;
      setAdhanPlayback(next);

      const wasActive = prev === 'playing' || prev === 'loading';
      if (wasActive && (next.status === 'idle' || next.status === 'blocked' || next.status === 'error')) {
        const toResume = resumeAfterAdhanRef.current;
        resumeAfterAdhanRef.current = { quran: false, ambient: false };
        if (toResume.quran && quranAudioRef.current) {
          void quranAudioRef.current
            .play()
            .then(() => setQuranPlaying(true))
            .catch(() => setQuranPlaying(false));
        } else if (toResume.ambient) {
          audioEngine.playTrack(currentTrackRef.current, volumeRef.current);
          setIsPlaying(true);
        }
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Scope the Adhan duplicate-prevention ledger per signed-in user or local workspace
  useEffect(() => {
    firedLedgerRef.current = loadFiredLedger(scopeKey);
  }, [scopeKey]);

  // Supabase Auth listener
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) {
        setState(loadWorkspace(data.session.user.id, data.session.user.email ?? ''));
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        setState(loadWorkspace(nextSession.user.id, nextSession.user.email ?? ''));
      } else {
        setState(loadWorkspace('local-user'));
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // Hydrate records from Supabase when authenticated
  useEffect(() => {
    if (!supabase || !session?.user) return;
    const uid = session.user.id;
    let active = true;
    (async () => {
      try {
        const [profileRes, tasksRes, habitsRes, hLogsRes, goalsRes, msRes, pLogsRes] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
          supabase.from('tasks').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
          supabase.from('habits').select('*').eq('user_id', uid),
          supabase.from('habit_logs').select('*').eq('user_id', uid),
          supabase.from('goals').select('*').eq('user_id', uid),
          supabase.from('goal_milestones').select('*').eq('user_id', uid),
          supabase.from('prayer_logs').select('*').eq('user_id', uid),
        ]);
        if (!active) return;

        const remoteProfile = profileRes.data && !profileRes.error ? (profileRes.data as Record<string, unknown>) : null;
        if (remoteProfile) {
          const remoteLocale = remoteProfile.locale;
          if (remoteLocale === 'ar' || remoteLocale === 'en') {
            setExt((curr) => (curr.locale === remoteLocale ? curr : { ...curr, locale: remoteLocale }));
          }
        }

        setState((prev) => ({
          ...prev,
          profile: remoteProfile
            ? {
                ...prev.profile,
                ...(remoteProfile as Partial<UserProfile>),
                id: prev.profile.id,
                email: (remoteProfile.email as string | undefined) || prev.profile.email,
              }
            : prev.profile,
          tasks: tasksRes.data && !tasksRes.error ? (tasksRes.data as Task[]) : prev.tasks,
          habits: habitsRes.data && !habitsRes.error ? habitsRes.data : prev.habits,
          habitLogs: hLogsRes.data && !hLogsRes.error ? hLogsRes.data : prev.habitLogs,
          goals: goalsRes.data && !goalsRes.error ? goalsRes.data : prev.goals,
          milestones: msRes.data && !msRes.error ? msRes.data : prev.milestones,
          prayerLogs: pLogsRes.data && !pLogsRes.error ? pLogsRes.data : prev.prayerLogs,
        }));
      } catch {
        // Keep local workspace intact if migrations are pending
      }
    })();
    return () => {
      active = false;
    };
  }, [session?.user]);

  useEffect(() => {
    saveWorkspace(scopeKey, state);
  }, [scopeKey, state]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Focus timer tick
  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSecondsLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          const todayStr = format(new Date(), 'yyyy-MM-dd');
          setState((curr) => {
            const existing = curr.checkins.find((c) => c.checkin_date === todayStr);
            const nextCheckin: DailyCheckin = existing
              ? { ...existing, focus_minutes: existing.focus_minutes + 25, updated_at: new Date().toISOString() }
              : {
                  id: makeUuid(),
                  user_id: curr.profile.id,
                  checkin_date: todayStr,
                  mood: 'focused',
                  daily_note: '',
                  water_ml: 0,
                  focus_minutes: 25,
                  achievements: [ext.locale === 'ar' ? 'إتمام جلسة تركيز لمدة ٢٥ دقيقة' : 'Completed a 25-minute focus block'],
                  updated_at: new Date().toISOString(),
                };
            return {
              ...curr,
              checkins: [nextCheckin, ...curr.checkins.filter((c) => c.checkin_date !== todayStr)],
            };
          });
          audioEngine.playFocusChime(state.preferences.volume);
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, state.preferences.volume, ext.locale]);

  const activeTimezone = useMemo(
    () => resolveProfileTimezone(state.profile),
    [state.profile.timezone, state.profile.country_code, state.profile.governorate_id, state.profile.city]
  );

  const activeDateKey = useMemo(
    () => getDatePartsInTimezone(now, activeTimezone).dateKey,
    [now, activeTimezone]
  );

  const prayerBundle = useMemo(
    () =>
      calculateDailyPrayerBundle(
        now,
        state.profile.latitude,
        state.profile.longitude,
        state.profile.prayer_method,
        {
          timezone: activeTimezone,
          asrMethod: state.profile.asr_method ?? 'Shafi',
          highLatitudeRule: state.preferences.highLatitudeRule ?? 'TwilightAngle',
          adjustments: state.preferences.prayerAdjustments,
        }
      ),
    [
      activeDateKey,
      state.profile.latitude,
      state.profile.longitude,
      state.profile.prayer_method,
      state.profile.asr_method,
      activeTimezone,
      state.preferences.highLatitudeRule,
      state.preferences.prayerAdjustments,
    ]
  );

  const tomorrowFajr = useMemo(
    () =>
      calculateNextDayFajr(
        now,
        state.profile.latitude,
        state.profile.longitude,
        state.profile.prayer_method,
        {
          timezone: activeTimezone,
          asrMethod: state.profile.asr_method ?? 'Shafi',
          highLatitudeRule: state.preferences.highLatitudeRule ?? 'TwilightAngle',
          adjustments: state.preferences.prayerAdjustments,
        }
      ),
    [
      activeDateKey,
      state.profile.latitude,
      state.profile.longitude,
      state.profile.prayer_method,
      state.profile.asr_method,
      activeTimezone,
      state.preferences.highLatitudeRule,
      state.preferences.prayerAdjustments,
    ]
  );

  const today = prayerBundle.dateKey;
  const schedule = prayerBundle.prayers;
  const nextPrayer = useMemo(
    () => getNextPrayer(schedule, now, tomorrowFajr, ext.locale, ext.numerals),
    [schedule, now, tomorrowFajr, ext.locale, ext.numerals]
  );

  const prayerStatuses = useMemo(() => {
    const map: Record<PrayerName, PrayerStatus> = {
      Fajr: 'pending',
      Dhuhr: 'pending',
      Asr: 'pending',
      Maghrib: 'pending',
      Isha: 'pending',
    };
    PRAYER_ORDER.forEach((p) => {
      const found = state.prayerLogs.find((l) => l.log_date === today && l.prayer_name === p);
      if (found) map[p] = found.status;
    });
    return map;
  }, [state.prayerLogs, today]);

  const playQuranSelection = useCallback((reciter: Reciter, surahNumber: number) => {
    const safeSurah = getDefaultSurahForReciter(reciter, surahNumber);
    setPlaybackMode('surah');
    setActiveStation(null);
    setActiveReciter(reciter);
    setActiveSurah(safeSurah);
    setAudioError(null);
    audioEngine.stop();
    setIsPlaying(false);
    setRecentlyPlayed((prev) =>
      [{ reciterId: reciter.id, surahNumber: safeSurah, timestamp: new Date().toISOString() }, ...prev.filter((p) => !(p.reciterId === reciter.id && p.surahNumber === safeSurah))].slice(0, 12)
    );

    const url = buildSurahAudioUrl(reciter, safeSurah);
    const el = quranAudioRef.current;
    if (!el) return;
    el.src = url;
    el.playbackRate = playbackSpeed;
    el.volume = Math.max(0, Math.min(1, state.preferences.volume));
    void el.play().then(() => {
      setQuranPlaying(true);
    }).catch(() => {
      setQuranPlaying(false);
      setAudioError(tI18n('audio.surahUnavailable'));
    });
  }, [playbackSpeed, state.preferences.volume, tI18n]);

  const playLiveStation = useCallback((station: RadioStation) => {
    if (!station.liveAvailable) {
      setAudioError(tI18n('audio.stationOffline', { status: station.liveStatus }));
      return;
    }
    setPlaybackMode('live');
    setActiveStation(station);
    setAudioError(null);
    setQuranProgress(0);
    setQuranDuration(0);
    audioEngine.stop();
    setIsPlaying(false);
    const el = quranAudioRef.current;
    if (!el) return;
    el.src = station.streamUrl;
    el.playbackRate = 1;
    el.volume = Math.max(0, Math.min(1, state.preferences.volume));
    void el.play().then(() => {
      setQuranPlaying(true);
    }).catch(() => {
      setQuranPlaying(false);
      setAudioError(tI18n('audio.liveUnavailable'));
    });
  }, [state.preferences.volume, tI18n]);

  const handleRefreshCatalog = useCallback(() => {
    setIsRefreshingCatalog(true);
    setCatalogNotice(null);
    void refreshCatalogFromUpstream()
      .then((next) => {
        setQuranCatalog(next);
        setCatalogNotice(
          tI18n('audio.catalogRefreshed', {
            reciters: next.reciters.length,
            radios: next.mainRadios.length,
          })
        );
      })
      .catch((err) => {
        setCatalogNotice(
          tI18n('audio.catalogRefreshFailed', {
            reason: String(err?.message ?? 'network'),
          })
        );
      })
      .finally(() => setIsRefreshingCatalog(false));
  }, [tI18n]);

  const handleResetCatalog = useCallback(() => {
    const restored = resetCatalogToBundled();
    setQuranCatalog(restored);
    setCatalogNotice(tI18n('audio.catalogRestored'));
  }, [tI18n]);

  const toggleQuranPlay = useCallback(() => {
    const el = quranAudioRef.current;
    if (!el) return;
    if (!el.src) {
      if (playbackMode === 'live' && activeStation) playLiveStation(activeStation);
      else playQuranSelection(activeReciter, activeSurah);
      return;
    }
    if (quranPlaying) {
      el.pause();
      setQuranPlaying(false);
    } else {
      void el.play().then(() => setQuranPlaying(true)).catch(() => setQuranPlaying(false));
    }
  }, [playbackMode, activeStation, activeReciter, activeSurah, quranPlaying, playLiveStation, playQuranSelection]);

  const addNotification = useCallback((title: string, body: string, category: 'task' | 'prayer' | 'achievement' = 'achievement') => {
    setState((prev) => ({
      ...prev,
      notifications: [
        { id: makeUuid(), title, body, category, timestamp: new Date().toISOString(), read: false },
        ...prev.notifications,
      ].slice(0, 20),
    }));
  }, []);

  const resolveVoiceEntry = useCallback(
    (voiceId: string): AdhanVoiceEntry | undefined =>
      BUILTIN_ADHAN_VOICES.find((v) => v.id === voiceId) ??
      customVoices.find((v) => v.id === voiceId) ??
      BUILTIN_ADHAN_VOICES[0],
    [customVoices]
  );

  const playAdhanForPrayer = useCallback(
    async (prayer: PrayerScheduleItem) => {
      const selectedId =
        prayer.name === 'Fajr' && state.preferences.fajrAdhanVoiceId !== 'same'
          ? state.preferences.fajrAdhanVoiceId
          : state.preferences.adhanVoiceId;
      const voice = resolveVoiceEntry(selectedId);

      // Silent visual mode should never interrupt Quran or ambient playback
      if (!voice || voice.sourceType === 'silent') {
        setBlockedAlert(null);
        return;
      }

      // Snapshot active background audio so it resumes cleanly once Adhan finishes or stops
      const wasQuranPlaying = Boolean(quranAudioRef.current && !quranAudioRef.current.paused);
      const wasAmbientPlaying = isPlaying;
      if (wasQuranPlaying || wasAmbientPlaying) {
        resumeAfterAdhanRef.current = { quran: wasQuranPlaying, ambient: wasAmbientPlaying };
      }

      // Pause ambient & Quran playback cleanly without losing selected track/Surah
      if (wasAmbientPlaying) {
        audioEngine.stop();
        setIsPlaying(false);
      }
      if (wasQuranPlaying && quranAudioRef.current) {
        quranAudioRef.current.pause();
        setQuranPlaying(false);
      }

      const prayerLabel = tI18n(`prayers.${prayer.name}`, { defaultValue: prayer.name });
      const res = await adhanPlayer.playVoice(voice, state.preferences.adhanVolume ?? 0.75, prayerLabel);
      if (res === 'blocked' || res === 'error') {
        const toResume = resumeAfterAdhanRef.current;
        resumeAfterAdhanRef.current = { quran: false, ambient: false };
        if (toResume.quran && quranAudioRef.current) {
          void quranAudioRef.current.play().then(() => setQuranPlaying(true)).catch(() => setQuranPlaying(false));
        } else if (toResume.ambient) {
          audioEngine.playTrack(currentTrackRef.current, volumeRef.current);
          setIsPlaying(true);
        }
      }
      if (res === 'blocked') {
        setBlockedAlert({ prayer });
      } else {
        setBlockedAlert(null);
      }
    },
    [
      isPlaying,
      state.preferences.fajrAdhanVoiceId,
      state.preferences.adhanVoiceId,
      state.preferences.adhanVolume,
      resolveVoiceEntry,
      tI18n,
    ]
  );

  const handlePreviewAdhanVoice = useCallback(
    (voiceId: string, requireReal = false) => {
      let voice = resolveVoiceEntry(voiceId);
      if (requireReal && !isRealAdhanVoice(voice)) {
        voice = BUILTIN_ADHAN_VOICES.find((v) => v.id === DEFAULT_REAL_ADHAN_ID) ?? voice;
      }
      if (voice && voice.sourceType !== 'silent') {
        const wasQuranPlaying = Boolean(quranAudioRef.current && !quranAudioRef.current.paused);
        const wasAmbientPlaying = isPlaying;
        if (wasQuranPlaying || wasAmbientPlaying) {
          resumeAfterAdhanRef.current = { quran: wasQuranPlaying, ambient: wasAmbientPlaying };
        }
        if (wasAmbientPlaying) {
          audioEngine.stop();
          setIsPlaying(false);
        }
        if (wasQuranPlaying && quranAudioRef.current) {
          quranAudioRef.current.pause();
          setQuranPlaying(false);
        }
      }
      const label = voice ? (ext.locale === 'ar' ? voice.nameAr : voice.nameEn) : undefined;
      void adhanPlayer.playVoice(voice, state.preferences.adhanVolume ?? 0.75, label).then((res) => {
        if (res === 'error') {
          const toResume = resumeAfterAdhanRef.current;
          resumeAfterAdhanRef.current = { quran: false, ambient: false };
          if (toResume.quran && quranAudioRef.current) {
            void quranAudioRef.current.play().then(() => setQuranPlaying(true)).catch(() => setQuranPlaying(false));
          } else if (toResume.ambient) {
            audioEngine.playTrack(currentTrackRef.current, volumeRef.current);
            setIsPlaying(true);
          }
          addNotification(tI18n('adhan.sectionTitle'), tI18n('adhan.playbackError'), 'prayer');
        }
      });
    },
    [isPlaying, resolveVoiceEntry, state.preferences.adhanVolume, ext.locale, addNotification, tI18n]
  );

  const handleStopAdhan = useCallback(() => {
    adhanPlayer.stop();
  }, []);

  const handleUnlockAudio = useCallback(async () => {
    return adhanPlayer.unlock();
  }, []);

  // Automatic Adhan scheduler with duplicate-prevention ledger & wake/focus/visibility recovery
  const runAdhanCheck = useCallback(
    (atDate: Date) => {
      const event = evaluateAdhanTick({
        nowMs: atDate.getTime(),
        dateKey: prayerBundle.dateKey,
        schedule: prayerBundle.prayers,
        ledger: firedLedgerRef.current,
        adhanEnabled: state.preferences.adhanEnabled,
        perPrayer: state.preferences.adhanPerPrayer,
        doNotDisturb: state.preferences.doNotDisturb,
      });
      if (!event) return;

      // Persist fired mark BEFORE async playback so reloads/concurrent ticks never double-fire
      const nextLedger = markPrayerFired(
        firedLedgerRef.current,
        event.dateKey,
        event.prayer.name,
        atDate.getTime()
      );
      firedLedgerRef.current = nextLedger;
      saveFiredLedger(scopeKey, nextLedger);

      const prayerLabel = tI18n(`prayers.${event.prayer.name}`, { defaultValue: event.prayer.name });
      const timeLabel = formatPrayerTime(event.prayer, activeTimezone, ext.locale, ext.numerals);

      const methodLabel = tI18n(`prayers.methods.${state.profile.prayer_method}`, {
        defaultValue: state.profile.prayer_method,
      });

      if (event.kind === 'trigger') {
        setMissedAlert(null);
        addNotification(
          tI18n('adhan.arrivalTitle', { prayer: prayerLabel }),
          tI18n('adhan.arrivalBody', { time: timeLabel, method: methodLabel }),
          'prayer'
        );
        if (
          state.preferences.adhanUseBrowserNotifications &&
          typeof window !== 'undefined' &&
          'Notification' in window &&
          window.Notification.permission === 'granted'
        ) {
          try {
            new window.Notification(tI18n('adhan.arrivalTitle', { prayer: prayerLabel }), {
              body: tI18n('adhan.arrivalBody', { time: timeLabel, method: methodLabel }),
              tag: `redora-adhan-${event.dateKey}-${event.prayer.name}`,
            });
          } catch {
            // Ignore environments where Notification constructor is restricted
          }
        }
        void playAdhanForPrayer(event.prayer);
      } else if (event.kind === 'missed') {
        setMissedAlert({ prayer: event.prayer, dateKey: event.dateKey });
      }
    },
    [
      prayerBundle,
      state.preferences.adhanEnabled,
      state.preferences.adhanPerPrayer,
      state.preferences.doNotDisturb,
      state.preferences.adhanUseBrowserNotifications,
      state.profile.prayer_method,
      scopeKey,
      activeTimezone,
      ext.locale,
      ext.numerals,
      tI18n,
      addNotification,
      playAdhanForPrayer,
    ]
  );

  useEffect(() => {
    runAdhanCheck(now);
  }, [now, runAdhanCheck]);

  useEffect(() => {
    const onWake = () => {
      if (document.visibilityState === 'visible') {
        const fresh = new Date();
        setNow(fresh);
        runAdhanCheck(fresh);
      }
    };
    const onFocus = () => {
      const fresh = new Date();
      setNow(fresh);
      runAdhanCheck(fresh);
    };
    document.addEventListener('visibilitychange', onWake);
    window.addEventListener('focus', onFocus);
    return () => {
      document.removeEventListener('visibilitychange', onWake);
      window.removeEventListener('focus', onFocus);
    };
  }, [runAdhanCheck]);

  // Core CRUD handlers
  const handleTogglePlayAmbient = () => {
    if (isPlaying) {
      audioEngine.stop();
      setIsPlaying(false);
    } else {
      quranAudioRef.current?.pause();
      setQuranPlaying(false);
      audioEngine.playTrack(currentTrack, state.preferences.volume);
      setIsPlaying(true);
    }
  };

  const handleSelectTrack = (track: AmbientTrack) => {
    quranAudioRef.current?.pause();
    setQuranPlaying(false);
    setState((prev) => ({ ...prev, preferences: { ...prev.preferences, selectedTrackId: track.id } }));
    audioEngine.playTrack(track, state.preferences.volume);
    setIsPlaying(true);
  };

  const handleMarkPrayer = (name: PrayerName, status: PrayerStatus) => {
    const log = {
      id: makeUuid(),
      user_id: scopeKey,
      log_date: today,
      prayer_name: name,
      status,
      prayed_at: status === 'pending' || status === 'missed' ? null : new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      prayerLogs: [log, ...prev.prayerLogs.filter((l) => !(l.log_date === today && l.prayer_name === name))],
    }));
    if (supabase && session?.user) {
      void supabase.from('prayer_logs').upsert(log, { onConflict: 'user_id,log_date,prayer_name' });
    }
  };

  const handleAddTask = (payload: Omit<Task, 'id' | 'user_id' | 'created_at' | 'completed' | 'completed_at'>) => {
    const newTask: Task = {
      ...payload,
      id: makeUuid(),
      user_id: scopeKey,
      completed: false,
      completed_at: null,
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    if (supabase && session?.user) void supabase.from('tasks').insert(newTask);
  };

  const handleToggleTask = (id: string) => {
    let nextCompleted = false;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== id) return task;
        nextCompleted = !task.completed;
        return { ...task, completed: nextCompleted, completed_at: nextCompleted ? new Date().toISOString() : null };
      }),
    }));
    if (supabase && session?.user) {
      void supabase.from('tasks').update({ completed: nextCompleted, completed_at: nextCompleted ? new Date().toISOString() : null }).eq('id', id).eq('user_id', session.user.id);
    }
  };

  const handleUpdateTask = (id: string, patch: Partial<Task>) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.map((task) => (task.id === id ? { ...task, ...patch } : task)) }));
    if (supabase && session?.user) void supabase.from('tasks').update(patch).eq('id', id).eq('user_id', session.user.id);
  };

  const handleDeleteTask = (id: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((task) => task.id !== id) }));
    if (supabase && session?.user) void supabase.from('tasks').delete().eq('id', id).eq('user_id', session.user.id);
  };

  const handleAddHabit = (name: string, category: string, target_per_week: number) => {
    const newHabit = { id: makeUuid(), user_id: scopeKey, name, category, target_per_week, color_token: 'emerald' as const, created_at: new Date().toISOString() };
    setState((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
    if (supabase && session?.user) void supabase.from('habits').insert(newHabit);
  };

  const handleDeleteHabit = (id: string) => {
    setState((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id), habitLogs: prev.habitLogs.filter((l) => l.habit_id !== id) }));
    if (supabase && session?.user) void supabase.from('habits').delete().eq('id', id).eq('user_id', session.user.id);
  };

  const handleToggleHabitDate = (habitId: string, dateStr: string) => {
    const exists = state.habitLogs.some((l) => l.habit_id === habitId && l.log_date === dateStr && l.completed);
    if (exists) {
      setState((prev) => ({ ...prev, habitLogs: prev.habitLogs.filter((l) => !(l.habit_id === habitId && l.log_date === dateStr)) }));
      if (supabase && session?.user) void supabase.from('habit_logs').delete().eq('habit_id', habitId).eq('log_date', dateStr).eq('user_id', session.user.id);
    } else {
      const entry = { id: makeUuid(), user_id: scopeKey, habit_id: habitId, log_date: dateStr, completed: true, created_at: new Date().toISOString() };
      setState((prev) => ({ ...prev, habitLogs: [...prev.habitLogs, entry] }));
      if (supabase && session?.user) void supabase.from('habit_logs').upsert(entry, { onConflict: 'habit_id,log_date' });
    }
  };

  const handleUpdateCheckin = (patch: Partial<DailyCheckin>) => {
    setState((prev) => {
      const existing = prev.checkins.find((c) => c.checkin_date === today) ?? {
        id: makeUuid(),
        user_id: scopeKey,
        checkin_date: today,
        mood: 'steady' as const,
        daily_note: '',
        water_ml: 0,
        focus_minutes: 0,
        achievements: [],
        updated_at: new Date().toISOString(),
      };
      const updated = { ...existing, ...patch, updated_at: new Date().toISOString() };
      return { ...prev, checkins: [updated, ...prev.checkins.filter((c) => c.checkin_date !== today)] };
    });
  };

  const handleAddGoal = (title: string, description: string, horizon: GoalHorizon, target_date: string | null) => {
    const newGoal = { id: makeUuid(), user_id: scopeKey, title, description, horizon, target_date, progress: 0, status: 'active' as const, created_at: new Date().toISOString() };
    setState((prev) => ({ ...prev, goals: [newGoal, ...prev.goals] }));
    if (supabase && session?.user) void supabase.from('goals').insert(newGoal);
  };

  const handleToggleBookmark = (surah_number: number, surah_name: string, ayah_number: number) => {
    setState((prev) => {
      const exists = prev.bookmarks.some((b) => b.surah_number === surah_number && b.ayah_number === ayah_number);
      if (exists) {
        return { ...prev, bookmarks: prev.bookmarks.filter((b) => !(b.surah_number === surah_number && b.ayah_number === ayah_number)) };
      }
      return {
        ...prev,
        bookmarks: [{ id: makeUuid(), user_id: scopeKey, surah_number, surah_name, ayah_number, note: '', created_at: new Date().toISOString() }, ...prev.bookmarks],
      };
    });
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
    if (supabase && session?.user) {
      void Promise.resolve(supabase.from('profiles').update(patch).eq('id', session.user.id)).catch(() => {
        // Ignore if migration 003 columns have not yet been applied in Supabase
      });
    }
  };

  const handleUpdateExt = useCallback((patch: Partial<ExtendedSettings>) => {
    setExt((curr) => ({ ...curr, ...patch }));
    if (patch.locale && supabase && session?.user) {
      void Promise.resolve(
        supabase.from('profiles').update({ locale: patch.locale }).eq('id', session.user.id)
      ).catch(() => {
        // Ignore if locale column is not yet added in Supabase
      });
    }
  }, [session?.user]);

  const handleUpdatePrefs = (patch: Partial<WorkspacePreferences>) => {
    setState((prev) => ({ ...prev, preferences: { ...prev.preferences, ...patch } }));
  };

  const handleExportBackup = () => {
    const json = JSON.stringify({ workspace: state, settings: ext, adhkarCounts, customDhikr, favReciters, duaFavs }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const filename = `redora-backup-${today}.json`;
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setState((prev) => ({
      ...prev,
      downloads: [{ id: makeUuid(), filename, sizeLabel: `${(blob.size / 1024).toFixed(1)} KB`, progress: 100, status: 'completed' }, ...prev.downloads],
    }));
  };

  const activeSurahMeta = ALL_SURAHS.find((s) => s.number === activeSurah) ?? ALL_SURAHS[0];
  const islandJustify =
    ext.islandPosition === 'top-left'
      ? 'justify-start'
      : ext.islandPosition === 'top-right'
      ? 'justify-end'
      : 'justify-center';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden text-slate-900 dark:text-slate-100">
      {/* Persistent hidden HTML5 audio element for Quran reciters */}
      <audio
        ref={quranAudioRef}
        onTimeUpdate={(e) => setQuranProgress(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setQuranDuration(e.currentTarget.duration)}
        onEnded={() => {
          if (playbackMode === 'live') {
            setQuranPlaying(false);
            return;
          }
          if (repeatSurah) {
            playQuranSelection(activeReciter, activeSurah);
          } else {
            const idx = activeReciter.availableSurahNumbers.indexOf(activeSurah);
            if (idx >= 0 && idx < activeReciter.availableSurahNumbers.length - 1) {
              playQuranSelection(activeReciter, activeReciter.availableSurahNumbers[idx + 1]);
            } else {
              setQuranPlaying(false);
            }
          }
        }}
        onError={() => {
          setQuranPlaying(false);
          setAudioError(tI18n('audio.serverError'));
        }}
      />

      {/* Atmospheric Wallpaper */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--canvas-bg)]">
        <img
          src={theme === 'dark' ? WALLPAPER_DARK : WALLPAPER_LIGHT}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-opacity duration-500"
          style={{ opacity: state.preferences.wallpaperOpacity }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-white/40 dark:from-black/35 dark:via-black/15 dark:to-black/55" />
      </div>

      {/* Lightweight GPU parallax depth & Islamic geometric lattice */}
      <SpatialBackdrop route={route} themeMode={theme} />

      {/* Persistent Desktop Top Bar + Dynamic Island */}
      <header className="sticky top-0 z-30 flex items-start justify-between gap-4 px-4 pt-3 pb-2 sm:px-6">
        <div className="flex items-center gap-3 pt-1.5 whitespace-nowrap shrink-0">
          <button
            type="button"
            onClick={() => setRoute('desktop')}
            className="font-display text-sm font-bold tracking-[0.14em] text-slate-900 dark:text-white"
          >
            REDORA
          </button>
          <span className="hidden text-xs text-slate-600 sm:inline dark:text-slate-300/80">
            {tI18n(`routes.${route}`, { defaultValue: t.routes[route] ?? route })}
          </span>
        </div>

        <div className={`hidden flex-1 md:flex ${islandJustify}`}>
          <DynamicIsland
            locale={ext.locale}
            t={t.island}
            expanded={islandExpanded}
            onToggleExpand={setIslandExpanded}
            nextPrayer={nextPrayer}
            prayerStatuses={prayerStatuses}
            onMarkPrayer={handleMarkPrayer}
            adhanPlaying={adhanPlayback.status === 'playing' || adhanPlayback.status === 'loading'}
            onPlayAdhan={() => handlePreviewAdhanVoice(state.preferences.adhanVoiceId, true)}
            onStopAdhan={handleStopAdhan}
            prayerTimeLabel={formatPrayerTime(nextPrayer.prayer, activeTimezone, ext.locale, ext.numerals)}
            isPlaying={isPlaying}
            currentTrack={currentTrack}
            onTogglePlay={handleTogglePlayAmbient}
            onNextTrack={() => {
              const idx = AMBIENT_TRACKS.findIndex((tr) => tr.id === currentTrack.id);
              handleSelectTrack(AMBIENT_TRACKS[(idx + 1) % AMBIENT_TRACKS.length]);
            }}
            quranPlaying={quranPlaying}
            quranReciterLabel={playbackMode === 'live' && activeStation ? activeStation.nameAr : activeReciter.nameAr}
            quranSurahLabel={playbackMode === 'live' && activeStation ? tI18n('island.liveRadio') : (ext.locale === 'ar' ? activeSurahMeta.nameAr : activeSurahMeta.nameEn)}
            onToggleQuranPlay={toggleQuranPlay}
            focusSecondsLeft={focusSecondsLeft}
            focusRunning={focusRunning}
            onToggleFocus={() => setFocusRunning((r) => !r)}
            onResetFocus={(mins = 25) => {
              setFocusRunning(false);
              setFocusSecondsLeft(mins * 60);
            }}
            notifications={state.notifications}
            onMarkAllRead={() => setState((prev) => ({ ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) }))}
            downloads={state.downloads}
            smartDhikrEnabled={state.preferences.smartDhikrEnabled}
            onOpenRoute={(r) => setRoute(r)}
          />
        </div>

        <div className="flex items-center gap-1.5 pt-0.5 whitespace-nowrap shrink-0">
          <span className="hidden px-2 font-mono-nums text-xs font-medium text-slate-800 sm:inline dark:text-slate-200">
            {format(now, 'HH:mm')}
          </span>
          <button
            type="button"
            onClick={() => handleUpdateExt({ locale: ext.locale === 'ar' ? 'en' : 'ar' })}
            aria-label={tI18n('topbar.switchLanguage')}
            title={tI18n('topbar.switchLanguage')}
            className="glass-panel flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold text-slate-800 hover:scale-105 dark:text-slate-100"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{ext.locale === 'ar' ? 'إنجليزي' : 'AR'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
            aria-label={tI18n('topbar.switchTheme')}
            className="glass-panel flex h-8 w-8 items-center justify-center rounded-full text-slate-800 hover:scale-105 dark:text-slate-100"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setControlCenterOpen((v) => !v)}
            aria-label={tI18n('topbar.controlCenter')}
            className="glass-panel flex h-8 w-8 items-center justify-center rounded-full text-slate-800 hover:scale-105 dark:text-slate-100"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setRoute('account')}
            aria-label={tI18n('topbar.openAccount')}
            className="glass-panel flex h-8 w-8 items-center justify-center rounded-full text-slate-800 hover:scale-105 dark:text-slate-100"
          >
            <UserCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          </button>
        </div>
      </header>

      {/* Mobile compact Dynamic Island */}
      <div className="relative z-20 flex justify-center px-4 pb-3 md:hidden">
        <DynamicIsland
          locale={ext.locale}
          t={t.island}
          expanded={islandExpanded}
          onToggleExpand={setIslandExpanded}
          nextPrayer={nextPrayer}
          prayerStatuses={prayerStatuses}
          onMarkPrayer={handleMarkPrayer}
          adhanPlaying={adhanPlayback.status === 'playing' || adhanPlayback.status === 'loading'}
          onPlayAdhan={() => handlePreviewAdhanVoice(state.preferences.adhanVoiceId, true)}
          onStopAdhan={handleStopAdhan}
          prayerTimeLabel={formatPrayerTime(nextPrayer.prayer, activeTimezone, ext.locale, ext.numerals)}
          isPlaying={isPlaying}
          currentTrack={currentTrack}
          onTogglePlay={handleTogglePlayAmbient}
          onNextTrack={() => {
            const idx = AMBIENT_TRACKS.findIndex((tr) => tr.id === currentTrack.id);
            handleSelectTrack(AMBIENT_TRACKS[(idx + 1) % AMBIENT_TRACKS.length]);
          }}
          quranPlaying={quranPlaying}
          quranReciterLabel={playbackMode === 'live' && activeStation ? activeStation.nameAr : activeReciter.nameAr}
          quranSurahLabel={playbackMode === 'live' && activeStation ? tI18n('island.liveRadio') : (ext.locale === 'ar' ? activeSurahMeta.nameAr : activeSurahMeta.nameEn)}
          onToggleQuranPlay={toggleQuranPlay}
          focusSecondsLeft={focusSecondsLeft}
          focusRunning={focusRunning}
          onToggleFocus={() => setFocusRunning((r) => !r)}
          onResetFocus={(mins = 25) => {
            setFocusRunning(false);
            setFocusSecondsLeft(mins * 60);
          }}
          notifications={state.notifications}
          onMarkAllRead={() => setState((prev) => ({ ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) }))}
          downloads={state.downloads}
          smartDhikrEnabled={state.preferences.smartDhikrEnabled}
          onOpenRoute={(r) => setRoute(r)}
        />
      </div>

      <ControlCenter
        open={controlCenterOpen}
        onClose={() => setControlCenterOpen(false)}
        theme={theme}
        onToggleTheme={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
        preferences={state.preferences}
        onUpdatePrefs={handleUpdatePrefs}
        isPlaying={isPlaying}
        currentTrack={currentTrack}
        onTogglePlay={handleTogglePlayAmbient}
        supabaseConfigured={isSupabaseConfigured}
        isSignedIn={Boolean(session)}
        onOpenAccount={() => setRoute('account')}
      />

      <main className="spatial-stage relative z-10 px-4 pt-2 pb-28 sm:px-6">
        {(blockedAlert || (missedAlert && route !== 'islamic')) && (
          <div className="mx-auto mb-3 max-w-4xl space-y-2">
            {blockedAlert && (
              <div
                role="alert"
                className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/12 px-4 py-3 text-xs text-slate-900 dark:text-amber-100"
              >
                <div className="flex items-start gap-2.5">
                  <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                  <div>
                    <p className="font-semibold">{tI18n('adhan.autoplayBlockedTitle')}</p>
                    <p className="mt-0.5 opacity-80">
                      {tI18n('adhan.autoplayBlockedBody', {
                        prayer: tI18n(`prayers.${blockedAlert.prayer.name}`, { defaultValue: blockedAlert.prayer.name }),
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void playAdhanForPrayer(blockedAlert.prayer)}
                    className="accent-btn rounded-xl px-3 py-1.5 text-xs font-semibold"
                  >
                    {tI18n('adhan.playNow')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBlockedAlert(null)}
                    aria-label={tI18n('adhan.dismiss')}
                    className="rounded-xl bg-black/10 p-1.5 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {missedAlert && route !== 'islamic' && (
              <div
                role="status"
                className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-slate-900 dark:text-emerald-100"
              >
                <div className="flex items-start gap-2.5">
                  <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" />
                  <div>
                    <p className="font-semibold">
                      {tI18n('adhan.missedBannerTitle', {
                        prayer: tI18n(`prayers.${missedAlert.prayer.name}`, { defaultValue: missedAlert.prayer.name }),
                        time: formatPrayerTime(missedAlert.prayer, activeTimezone, ext.locale, ext.numerals),
                      })}
                    </p>
                    <p className="mt-0.5 opacity-80">{tI18n('adhan.missedBannerBody')}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void playAdhanForPrayer(missedAlert.prayer);
                      setMissedAlert(null);
                    }}
                    className="accent-btn rounded-xl px-3 py-1.5 text-xs font-semibold"
                  >
                    {tI18n('adhan.playNow')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleMarkPrayer(missedAlert.prayer.name, 'prayed');
                      setMissedAlert(null);
                    }}
                    className="rounded-xl bg-black/10 px-3 py-1.5 text-xs font-semibold hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20"
                  >
                    {tI18n('adhan.markPrayed')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMissedAlert(null)}
                    aria-label={tI18n('adhan.dismiss')}
                    className="rounded-xl bg-black/10 p-1.5 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 18, scale: 0.975, rotateX: 3.5 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: -12, scale: 0.985, rotateX: -2.5 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'center top', transformStyle: 'preserve-3d' }}
          >
            {route === 'desktop' && (
              <DesktopView
                state={state}
                locale={ext.locale}
                numerals={ext.numerals}
                now={now}
                schedule={schedule}
                nextPrayer={nextPrayer}
                prayerStatuses={prayerStatuses}
                onMarkPrayer={handleMarkPrayer}
                onToggleTask={handleToggleTask}
                onAddWater={(amt) => {
                  const existing = state.checkins.find((c) => c.checkin_date === today);
                  handleUpdateCheckin({ water_ml: (existing?.water_ml ?? 0) + amt });
                }}
                onToggleHabitToday={(hid) => handleToggleHabitDate(hid, today)}
                onNavigate={setRoute}
                focusSecondsLeft={focusSecondsLeft}
                focusRunning={focusRunning}
                onToggleFocus={() => setFocusRunning((r) => !r)}
                isCloudActive={Boolean(isSupabaseConfigured && session)}
              />
            )}

            {route === 'checkin' && (
              <CheckinView
                state={state}
                today={today}
                prayerStatuses={prayerStatuses}
                onMarkPrayer={handleMarkPrayer}
                onToggleTask={handleToggleTask}
                onToggleHabitToday={(hid) => handleToggleHabitDate(hid, today)}
                onUpdateCheckin={handleUpdateCheckin}
              />
            )}

            {route === 'tasks' && (
              <TasksView
                tasks={state.tasks}
                onAddTask={handleAddTask}
                onUpdateTask={handleUpdateTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {route === 'habits' && (
              <HabitsView
                habits={state.habits}
                habitLogs={state.habitLogs}
                onAddHabit={handleAddHabit}
                onDeleteHabit={handleDeleteHabit}
                onToggleHabitDate={handleToggleHabitDate}
              />
            )}

            {route === 'goals' && (
              <GoalsView
                goals={state.goals}
                milestones={state.milestones}
                onAddGoal={handleAddGoal}
                onDeleteGoal={(id) => {
                  setState((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id), milestones: prev.milestones.filter((m) => m.goal_id !== id) }));
                  if (supabase && session?.user) void supabase.from('goals').delete().eq('id', id).eq('user_id', session.user.id);
                }}
                onAddMilestone={(goalId, title) => {
                  const ms = { id: makeUuid(), user_id: scopeKey, goal_id: goalId, title, completed: false, due_date: null, created_at: new Date().toISOString() };
                  setState((prev) => ({ ...prev, milestones: [...prev.milestones, ms] }));
                  if (supabase && session?.user) void supabase.from('goal_milestones').insert(ms);
                }}
                onToggleMilestone={(id) => setState((prev) => ({ ...prev, milestones: prev.milestones.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m)) }))}
                onDeleteMilestone={(id) => setState((prev) => ({ ...prev, milestones: prev.milestones.filter((m) => m.id !== id) }))}
              />
            )}

            {route === 'analytics' && <AnalyticsView state={state} theme={theme} />}

            {route === 'islamic' && (
              <IslamicView
                locale={ext.locale}
                numerals={ext.numerals}
                timezone={activeTimezone}
                city={state.profile.city}
                method={state.profile.prayer_method}
                schedule={schedule}
                sunrise={prayerBundle.sunrise}
                nextPrayer={nextPrayer}
                prayerStatuses={prayerStatuses}
                onMarkPrayer={handleMarkPrayer}
                adhanPlaying={adhanPlayback.status === 'playing' || adhanPlayback.status === 'loading'}
                adhanStatus={adhanPlayback.status}
                onPlayAdhan={() => handlePreviewAdhanVoice(state.preferences.adhanVoiceId, true)}
                onStopAdhan={handleStopAdhan}
                missedAlert={missedAlert}
                onDismissMissed={() => setMissedAlert(null)}
                bookmarks={state.bookmarks}
                onToggleBookmark={handleToggleBookmark}
                quranProgress={state.quranProgress}
                onUpdateQuranProgress={(patch) =>
                  setState((prev) => ({ ...prev, quranProgress: { ...prev.quranProgress, ...patch, updated_at: new Date().toISOString() } }))
                }
              />
            )}

            {route === 'quran' && (
              <QuranCenterView
                locale={ext.locale}
                numerals={ext.numerals}
                t={t.quran}
                bookmarks={state.bookmarks}
                quranProgress={state.quranProgress}
                readingHistory={readingHistory}
                onToggleBookmark={handleToggleBookmark}
                onUpdateProgress={(patch) =>
                  setState((prev) => ({ ...prev, quranProgress: { ...prev.quranProgress, ...patch, updated_at: new Date().toISOString() } }))
                }
                onAddHistory={(surahNumber, page) =>
                  setReadingHistory((prev) => [{ surahNumber, page, timestamp: new Date().toISOString() }, ...prev.filter((h) => h.page !== page)].slice(0, 20))
                }
                onPlaySurahRecitation={(surahNumber) => {
                  playQuranSelection(activeReciter, surahNumber);
                  setRoute('reciters');
                }}
              />
            )}

            {route === 'reciters' && (
              <RecitersView
                locale={ext.locale}
                numerals={ext.numerals}
                t={t.reciters}
                catalog={quranCatalog}
                isRefreshingCatalog={isRefreshingCatalog}
                catalogNotice={catalogNotice}
                onRefreshCatalog={handleRefreshCatalog}
                onResetCatalog={handleResetCatalog}
                playbackMode={playbackMode}
                activeReciter={activeReciter}
                activeStation={activeStation}
                activeSurah={activeSurah}
                isPlaying={quranPlaying}
                progress={quranProgress}
                duration={quranDuration}
                playbackSpeed={playbackSpeed}
                repeatSurah={repeatSurah}
                sleepMinutes={sleepMinutes}
                favoriteReciterIds={favReciters}
                recentlyPlayed={recentlyPlayed}
                audioError={audioError}
                onPlaySelection={playQuranSelection}
                onPlayLiveStation={playLiveStation}
                onTogglePlay={toggleQuranPlay}
                onSeek={(pct) => {
                  if (quranAudioRef.current && quranDuration > 0) {
                    quranAudioRef.current.currentTime = (pct / 100) * quranDuration;
                  }
                }}
                onChangeSpeed={setPlaybackSpeed}
                onToggleRepeat={() => setRepeatSurah((r) => !r)}
                onSetSleepTimer={setSleepMinutes}
                onToggleFavoriteReciter={(id) =>
                  setFavReciters((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
                }
              />
            )}

            {route === 'adhkar' && (
              <AdhkarView
                locale={ext.locale}
                numerals={ext.numerals}
                t={t.adhkar}
                counts={adhkarCounts}
                favoriteIds={adhkarFavs}
                customDhikr={customDhikr}
                onIncrement={(id) => setAdhkarCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }))}
                onResetCount={(id) => setAdhkarCounts((prev) => ({ ...prev, [id]: 0 }))}
                onToggleFavorite={(id) => setAdhkarFavs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))}
                onAddCustom={(arabic, target) => setCustomDhikr((prev) => [{ id: makeUuid(), arabic, target }, ...prev])}
                onDeleteCustom={(id) => setCustomDhikr((prev) => prev.filter((x) => x.id !== id))}
              />
            )}

            {route === 'duas' && (
              <DuasView
                locale={ext.locale}
                t={t.duas}
                favoriteIds={duaFavs}
                onToggleFavorite={(id) => setDuaFavs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))}
              />
            )}

            {route === 'utilities' && (
              <UtilitiesView
                state={state}
                isPlaying={isPlaying}
                currentTrack={currentTrack}
                onSelectTrack={handleSelectTrack}
                onTogglePlay={handleTogglePlayAmbient}
                onAddShelfItem={(title, content, kind: ShelfItem['kind']) =>
                  setState((prev) => ({ ...prev, shelfItems: [{ id: makeUuid(), title, content, kind, created_at: new Date().toISOString() }, ...prev.shelfItems] }))
                }
                onDeleteShelfItem={(id) => setState((prev) => ({ ...prev, shelfItems: prev.shelfItems.filter((s) => s.id !== id) }))}
                onAddClipboard={(text) =>
                  setState((prev) => ({ ...prev, clipboardHistory: [{ id: makeUuid(), text, copied_at: new Date().toISOString() }, ...prev.clipboardHistory].slice(0, 20) }))
                }
                onDeleteClipboard={(id) => setState((prev) => ({ ...prev, clipboardHistory: prev.clipboardHistory.filter((c) => c.id !== id) }))}
                onTogglePlugin={(id) => setState((prev) => ({ ...prev, plugins: prev.plugins.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)) }))}
                onExportBackup={handleExportBackup}
                onAddDownload={(dl) => setState((prev) => ({ ...prev, downloads: [dl, ...prev.downloads] }))}
              />
            )}

            {route === 'settings' && (
              <SettingsView
                t={t.settings}
                themeMode={theme}
                onToggleThemeMode={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
                ext={ext}
                onUpdateExt={handleUpdateExt}
                profile={state.profile}
                onUpdateProfile={handleUpdateProfile}
                prefs={state.preferences}
                onUpdatePrefs={handleUpdatePrefs}
                customVoices={customVoices}
                adhanPlayback={adhanPlayback}
                onCustomVoicesChange={setCustomVoices}
                onPreviewVoice={handlePreviewAdhanVoice}
                onStopAdhan={handleStopAdhan}
                onUnlockAudio={handleUnlockAudio}
              />
            )}

            {route === 'account' && (
              <AccountView
                session={session}
                profile={state.profile}
                locale={ext.locale}
                onUpdateProfile={handleUpdateProfile}
                onNotify={(title, body) => addNotification(title, body, 'achievement')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Dock activeRoute={route} labels={t.routes} onSelect={setRoute} />
    </div>
  );
}
