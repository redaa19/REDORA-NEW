export type AppRoute =
  | 'desktop'
  | 'checkin'
  | 'tasks'
  | 'habits'
  | 'goals'
  | 'analytics'
  | 'islamic'
  | 'utilities'
  | 'account';

export type TaskPriority = 'low' | 'medium' | 'high';
export type GoalHorizon = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
export type PrayerStatus = 'prayed' | 'late' | 'missed' | 'pending';
export type PrayerMethod = 'MWL' | 'ISNA' | 'UmmAlQura' | 'Egyptian' | 'Karachi';

export type AsrMethod = 'Shafi' | 'Hanafi';
export type HighLatitudeRuleId = 'MiddleOfTheNight' | 'SeventhOfTheNight' | 'TwilightAngle';
export type PrayerAdjustments = Record<PrayerName, number>;
export type AdhanPrayerToggles = Record<PrayerName, boolean>;

export interface CityPreset {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezoneOffsetHours: number;
  timezone: string;
}

export interface UserLocation {
  country_code?: string | null;
  country_name?: string | null;
  governorate_id?: string | null;
  governorate_ar?: string | null;
  governorate_en?: string | null;
  markaz_id?: string | null;
  markaz_ar?: string | null;
  markaz_en?: string | null;
  locality_id?: string | null;
  locality_ar?: string | null;
  locality_en?: string | null;
  custom_locality?: string | null;
}

export interface UserProfile extends UserLocation {
  id: string;
  email: string;
  display_name: string;
  avatar_url?: string | null;
  city: string;
  latitude: number;
  longitude: number;
  prayer_method: PrayerMethod;
  asr_method?: AsrMethod;
  timezone?: string | null;
  hydration_goal_ml: number;
  theme_mode: 'dark' | 'light';
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  notes: string;
  priority: TaskPriority;
  category: string;
  due_date: string | null;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  category: string;
  target_per_week: number;
  color_token: 'emerald' | 'gold' | 'slate' | 'teal';
  created_at: string;
}

export interface HabitLog {
  id: string;
  user_id: string;
  habit_id: string;
  log_date: string; // YYYY-MM-DD
  completed: boolean;
  created_at: string;
}

export interface GoalMilestone {
  id: string;
  user_id: string;
  goal_id: string;
  title: string;
  completed: boolean;
  due_date: string | null;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string;
  horizon: GoalHorizon;
  target_date: string | null;
  progress: number;
  status: 'active' | 'completed' | 'archived';
  created_at: string;
}

export interface PrayerLog {
  id: string;
  user_id: string;
  log_date: string;
  prayer_name: PrayerName;
  status: PrayerStatus;
  prayed_at: string | null;
}

export interface DailyCheckin {
  id: string;
  user_id: string;
  checkin_date: string;
  mood: 'calm' | 'focused' | 'grateful' | 'steady' | 'tired';
  daily_note: string;
  water_ml: number;
  focus_minutes: number;
  achievements: string[];
  updated_at: string;
}

export interface QuranBookmark {
  id: string;
  user_id: string;
  surah_number: number;
  surah_name: string;
  ayah_number: number;
  note: string;
  created_at: string;
}

export interface QuranProgress {
  user_id: string;
  last_surah_number: number;
  last_ayah_number: number;
  pages_read: number;
  daily_goal_pages: number;
  updated_at: string;
}

export interface ShelfItem {
  id: string;
  title: string;
  content: string;
  kind: 'note' | 'link' | 'snippet';
  created_at: string;
}

export interface ClipboardItem {
  id: string;
  text: string;
  copied_at: string;
  pinned?: boolean;
}

export interface DownloadItem {
  id: string;
  filename: string;
  sizeLabel: string;
  progress: number;
  status: 'downloading' | 'completed' | 'paused';
}

export interface PluginItem {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
}

export interface RedoraNotification {
  id: string;
  title: string;
  body: string;
  category: 'prayer' | 'dhikr' | 'task' | 'water' | 'study' | 'achievement' | 'privacy';
  timestamp: string;
  read: boolean;
}

export interface WorkspacePreferences {
  adhanEnabled: boolean;
  adhanPerPrayer: AdhanPrayerToggles;
  adhanVoiceId: string;
  fajrAdhanVoiceId: string;
  adhanVolume: number;
  adhanUseBrowserNotifications: boolean;
  highLatitudeRule: HighLatitudeRuleId;
  prayerAdjustments: PrayerAdjustments;
  smartDhikrEnabled: boolean;
  waterRemindersEnabled: boolean;
  studyRemindersEnabled: boolean;
  doNotDisturb: boolean;
  wallpaperOpacity: number;
  selectedTrackId: string;
  volume: number;
}

export interface WorkspaceState {
  profile: UserProfile;
  tasks: Task[];
  habits: Habit[];
  habitLogs: HabitLog[];
  goals: Goal[];
  milestones: GoalMilestone[];
  prayerLogs: PrayerLog[];
  checkins: DailyCheckin[];
  bookmarks: QuranBookmark[];
  quranProgress: QuranProgress;
  shelfItems: ShelfItem[];
  clipboardHistory: ClipboardItem[];
  downloads: DownloadItem[];
  plugins: PluginItem[];
  notifications: RedoraNotification[];
  preferences: WorkspacePreferences;
}
