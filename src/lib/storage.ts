import { format, subDays } from 'date-fns';
import type { HabitLog, PrayerLog, WorkspaceState } from '../types/redora';

const STORAGE_KEY_PREFIX = 'redora_workspace_v1_';

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createSeedWorkspace(userId = 'local-user', email = ''): WorkspaceState {
  const today = new Date();
  const fmt = (d: Date) => format(d, 'yyyy-MM-dd');
  const todayStr = fmt(today);

  const h1 = makeId('hab');
  const h2 = makeId('hab');
  const h3 = makeId('hab');
  const h4 = makeId('hab');

  const g1 = makeId('goal');
  const g2 = makeId('goal');
  const g3 = makeId('goal');

  const habitLogs: HabitLog[] = [];
  for (let i = 0; i < 14; i++) {
    const dStr = fmt(subDays(today, i));
    if (i !== 3 && i !== 9) {
      habitLogs.push({ id: makeId('hlog'), user_id: userId, habit_id: h1, log_date: dStr, completed: true, created_at: new Date().toISOString() });
    }
    if (i % 2 === 0 || i < 4) {
      habitLogs.push({ id: makeId('hlog'), user_id: userId, habit_id: h2, log_date: dStr, completed: true, created_at: new Date().toISOString() });
    }
    if (i !== 1 && i !== 6 && i !== 11) {
      habitLogs.push({ id: makeId('hlog'), user_id: userId, habit_id: h3, log_date: dStr, completed: true, created_at: new Date().toISOString() });
    }
    if (i < 6) {
      habitLogs.push({ id: makeId('hlog'), user_id: userId, habit_id: h4, log_date: dStr, completed: true, created_at: new Date().toISOString() });
    }
  }

  const prayerLogs: PrayerLog[] = [];
  const prayerNames: Array<'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'> = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  for (let i = 0; i < 14; i++) {
    const dStr = fmt(subDays(today, i));
    prayerNames.forEach((p, idx) => {
      if (i === 0) {
        if (idx < 2) {
          prayerLogs.push({ id: makeId('plog'), user_id: userId, log_date: dStr, prayer_name: p, status: 'prayed', prayed_at: new Date().toISOString() });
        }
      } else {
        const missed = (i === 4 && p === 'Fajr') || (i === 10 && p === 'Asr');
        prayerLogs.push({
          id: makeId('plog'),
          user_id: userId,
          log_date: dStr,
          prayer_name: p,
          status: missed ? 'missed' : i % 5 === 0 && p === 'Isha' ? 'late' : 'prayed',
          prayed_at: missed ? null : new Date().toISOString(),
        });
      }
    });
  }

  return {
    profile: {
      id: userId,
      email,
      display_name: email ? email.split('@')[0] : 'REDORA Member',
      avatar_url: null,
      city: 'Cairo',
      latitude: 30.0444,
      longitude: 31.2357,
      prayer_method: 'Egyptian',
      asr_method: 'Shafi',
      timezone: 'Africa/Cairo',
      hydration_goal_ml: 2500,
      theme_mode: 'dark',
    },
    tasks: [
      {
        id: makeId('tsk'),
        user_id: userId,
        title: 'Finalize Supabase SQL migration in dashboard',
        notes: 'Paste supabase/migrations/001_redora_schema_and_rls.sql into SQL Editor',
        priority: 'high',
        category: 'Setup',
        due_date: todayStr,
        completed: false,
        completed_at: null,
        created_at: new Date().toISOString(),
      },
      {
        id: makeId('tsk'),
        user_id: userId,
        title: 'Read 4 pages of Surah Al-Kahf or daily wird',
        notes: 'Track bookmark inside the Islamic Center',
        priority: 'high',
        category: 'Spiritual',
        due_date: todayStr,
        completed: false,
        completed_at: null,
        created_at: new Date().toISOString(),
      },
      {
        id: makeId('tsk'),
        user_id: userId,
        title: 'Review weekly goals & prune low-value items',
        notes: 'Keep focus on 3 core outcomes',
        priority: 'medium',
        category: 'Planning',
        due_date: todayStr,
        completed: true,
        completed_at: new Date().toISOString(),
        created_at: subDays(today, 1).toISOString(),
      },
      {
        id: makeId('tsk'),
        user_id: userId,
        title: 'Complete deep work study block (50m)',
        notes: 'Turn on Do Not Disturb in Control Center',
        priority: 'medium',
        category: 'Study',
        due_date: fmt(subDays(today, -1)),
        completed: false,
        completed_at: null,
        created_at: new Date().toISOString(),
      },
    ],
    habits: [
      { id: h1, user_id: userId, name: 'Morning Adhkar', category: 'Spiritual', target_per_week: 7, color_token: 'emerald', created_at: subDays(today, 14).toISOString() },
      { id: h2, user_id: userId, name: 'Quran Reading (20m)', category: 'Spiritual', target_per_week: 7, color_token: 'gold', created_at: subDays(today, 14).toISOString() },
      { id: h3, user_id: userId, name: 'Deep Study Session', category: 'Focus', target_per_week: 6, color_token: 'teal', created_at: subDays(today, 14).toISOString() },
      { id: h4, user_id: userId, name: 'Evening Walk & Stretch', category: 'Wellness', target_per_week: 5, color_token: 'slate', created_at: subDays(today, 14).toISOString() },
    ],
    habitLogs,
    goals: [
      {
        id: g1,
        user_id: userId,
        title: 'Connect personal Supabase & Google OAuth',
        description: 'Run idempotent SQL migration and enable Google provider in Supabase Auth.',
        horizon: 'weekly',
        target_date: fmt(subDays(today, -5)),
        progress: 33,
        status: 'active',
        created_at: new Date().toISOString(),
      },
      {
        id: g2,
        user_id: userId,
        title: 'Complete consistent 5 daily prayers for 30 days',
        description: 'Log every prayer gently and protect transition time before each Adhan.',
        horizon: 'monthly',
        target_date: fmt(subDays(today, -24)),
        progress: 60,
        status: 'active',
        created_at: new Date().toISOString(),
      },
      {
        id: g3,
        user_id: userId,
        title: 'Finish Quran Juz Amma reflection notes',
        description: 'Bookmark meaningful verses and write concise daily reflections.',
        horizon: 'yearly',
        target_date: fmt(subDays(today, -120)),
        progress: 25,
        status: 'active',
        created_at: new Date().toISOString(),
      },
    ],
    milestones: [
      { id: makeId('ms'), user_id: userId, goal_id: g1, title: 'Review generated SQL migration file', completed: true, due_date: todayStr, created_at: new Date().toISOString() },
      { id: makeId('ms'), user_id: userId, goal_id: g1, title: 'Set VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY', completed: false, due_date: fmt(subDays(today, -1)), created_at: new Date().toISOString() },
      { id: makeId('ms'), user_id: userId, goal_id: g1, title: 'Configure Google Client ID & Secret in Supabase', completed: false, due_date: fmt(subDays(today, -2)), created_at: new Date().toISOString() },
      { id: makeId('ms'), user_id: userId, goal_id: g2, title: 'Log all 5 prayers for 7 straight days', completed: true, due_date: fmt(subDays(today, -3)), created_at: new Date().toISOString() },
      { id: makeId('ms'), user_id: userId, goal_id: g2, title: 'Enable gentle Adhan chime alerts', completed: true, due_date: todayStr, created_at: new Date().toISOString() },
    ],
    prayerLogs,
    checkins: [
      {
        id: makeId('chk'),
        user_id: userId,
        checkin_date: todayStr,
        mood: 'focused',
        daily_note: 'Keep the morning quiet and prioritize meaningful work before Dhuhr.',
        water_ml: 1250,
        focus_minutes: 50,
        achievements: ['Completed Morning Adhkar', 'Finished weekly planning'],
        updated_at: new Date().toISOString(),
      },
      {
        id: makeId('chk'),
        user_id: userId,
        checkin_date: fmt(subDays(today, 1)),
        mood: 'grateful',
        daily_note: 'Steady day with strong prayer consistency and evening reading.',
        water_ml: 2500,
        focus_minutes: 110,
        achievements: ['Met hydration goal', 'All 5 prayers logged'],
        updated_at: subDays(today, 1).toISOString(),
      },
    ],
    bookmarks: [
      {
        id: makeId('bm'),
        user_id: userId,
        surah_number: 94,
        surah_name: 'Ash-Sharh',
        ayah_number: 5,
        note: 'With hardship comes ease — read before deep work.',
        created_at: new Date().toISOString(),
      },
    ],
    quranProgress: {
      user_id: userId,
      last_surah_number: 94,
      last_ayah_number: 5,
      pages_read: 42,
      daily_goal_pages: 4,
      updated_at: new Date().toISOString(),
    },
    shelfItems: [
      {
        id: makeId('shf'),
        title: 'Supabase Migration Checklist',
        content: 'Run supabase/migrations/001_redora_schema_and_rls.sql in Supabase SQL Editor.',
        kind: 'note',
        created_at: new Date().toISOString(),
      },
      {
        id: makeId('shf'),
        title: 'AlQuran Cloud API',
        content: 'https://alquran.cloud/api',
        kind: 'link',
        created_at: new Date().toISOString(),
      },
    ],
    clipboardHistory: [
      {
        id: makeId('clp'),
        text: 'SubhanAllahi wa bihamdihi, SubhanAllahil-Azim',
        copied_at: new Date().toISOString(),
        pinned: true,
      },
    ],
    downloads: [
      {
        id: makeId('dl'),
        filename: '001_redora_schema_and_rls.sql',
        sizeLabel: '8.4 KB',
        progress: 100,
        status: 'completed',
      },
    ],
    plugins: [
      { id: 'plg-dhikr', name: 'Smart Dhikr Rotation', description: 'Cycles gentle remembrance phrases inside the Dynamic Island.', category: 'Spiritual', enabled: true },
      { id: 'plg-water', name: 'Hydration Companion', description: 'Tracks daily water intake and surfaces calm reminders.', category: 'Wellness', enabled: true },
      { id: 'plg-pomodoro', name: 'Focus Timer Bridge', description: 'Links 25/50m focus blocks directly with Daily Check-in minutes.', category: 'Productivity', enabled: true },
      { id: 'plg-weather', name: 'Open-Meteo Weather', description: 'Fetches current local weather without requiring an API key.', category: 'Utilities', enabled: true },
      { id: 'plg-quran-api', name: 'Live Quran Reader Fetch', description: 'Optionally loads additional Surahs via AlQuran Cloud HTTPS API.', category: 'Spiritual', enabled: true },
      { id: 'plg-privacy', name: 'Privacy Audit Monitor', description: 'Reports browser permission boundaries and clipboard safety.', category: 'Security', enabled: true },
    ],
    notifications: [
      {
        id: makeId('ntf'),
        title: 'Welcome to REDORA',
        body: 'Working in Local Workspace Mode until your Supabase URL & anon key are configured.',
        category: 'privacy',
        timestamp: new Date().toISOString(),
        read: false,
      },
      {
        id: makeId('ntf'),
        title: 'Hydration Reminder',
        body: 'Log your next glass of water from Daily Check-in or the Desktop widget.',
        category: 'water',
        timestamp: new Date().toISOString(),
        read: false,
      },
    ],
    preferences: {
      adhanEnabled: true,
      adhanPerPrayer: {
        Fajr: true,
        Dhuhr: true,
        Asr: true,
        Maghrib: true,
        Isha: true,
      },
      adhanVoiceId: 'adhan-nasser-al-qatami',
      fajrAdhanVoiceId: 'adhan-mishary-fajr',
      adhanVolume: 0.7,
      adhanUseBrowserNotifications: true,
      highLatitudeRule: 'TwilightAngle',
      prayerAdjustments: {
        Fajr: 0,
        Dhuhr: 0,
        Asr: 0,
        Maghrib: 0,
        Isha: 0,
      },
      smartDhikrEnabled: true,
      waterRemindersEnabled: true,
      studyRemindersEnabled: true,
      doNotDisturb: false,
      wallpaperOpacity: 0.9,
      selectedTrackId: 'dawn-serenity',
      volume: 0.55,
    },
  };
}

export function loadWorkspace(scopeKey: string, email = ''): WorkspaceState {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${scopeKey}`);
    if (!raw) return createSeedWorkspace(scopeKey, email);
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    const fallback = createSeedWorkspace(scopeKey, email);
    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      quranProgress: { ...fallback.quranProgress, ...(parsed.quranProgress ?? {}) },
      preferences: {
        ...fallback.preferences,
        ...(parsed.preferences ?? {}),
        adhanPerPrayer: {
          ...fallback.preferences.adhanPerPrayer,
          ...(parsed.preferences?.adhanPerPrayer ?? {}),
        },
        prayerAdjustments: {
          ...fallback.preferences.prayerAdjustments,
          ...(parsed.preferences?.prayerAdjustments ?? {}),
        },
      },
    };
  } catch {
    return createSeedWorkspace(scopeKey, email);
  }
}

export function saveWorkspace(scopeKey: string, state: WorkspaceState) {
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${scopeKey}`, JSON.stringify(state));
  } catch {
    // ignore storage quota errors gracefully
  }
}
