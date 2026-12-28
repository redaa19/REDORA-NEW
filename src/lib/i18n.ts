export type Locale = 'ar' | 'en';
export type NumeralSystem = 'western' | 'arabic';

export interface Translations {
  routes: Record<string, string>;
  common: {
    save: string;
    cancel: string;
    delete: string;
    add: string;
    edit: string;
    search: string;
    reset: string;
    close: string;
    play: string;
    pause: string;
    next: string;
    previous: string;
    favorite: string;
    copy: string;
    copied: string;
    done: string;
    loading: string;
    offline: string;
    all: string;
  };
  island: {
    prayer: string;
    quranAudio: string;
    media: string;
    focus: string;
    alerts: string;
    nextPrayer: string;
    countdown: string;
    nowReciting: string;
    remembrance: string;
    playChime: string;
    markAllRead: string;
    allQuiet: string;
  };
  desktop: {
    dailyCheckin: string;
    islamicCenter: string;
    quranCenter: string;
    tasksCompleted: string;
    habitsToday: string;
    prayersLogged: string;
    nextPrayer: string;
    todaysPriorities: string;
    manageAll: string;
    dailyHabits: string;
    viewStreaks: string;
    prayerSchedule: string;
    hydration: string;
    focusBlock: string;
    companionNotes: string;
    quickLauncher: string;
    localWorkspace: string;
    supabaseSync: string;
  };
  quran: {
    title: string;
    subtitle: string;
    surahsTab: string;
    juzTab: string;
    mushafTab: string;
    bookmarksTab: string;
    historyTab: string;
    searchPlaceholder: string;
    pageLabel: string;
    juzLabel: string;
    versesLabel: string;
    goToPage: string;
    fontSize: string;
    nightMode: string;
    showTranslation: string;
    readingGoal: string;
    lastPosition: string;
    markPageRead: string;
    verifiedNote: string;
    loadSurahBtn: string;
    mushafApiNote: string;
  };
  reciters: {
    title: string;
    subtitle: string;
    allReciters: string;
    favorites: string;
    recentlyPlayed: string;
    searchPlaceholder: string;
    selectSurah: string;
    sleepTimer: string;
    speed: string;
    repeatSurah: string;
    continuousPlay: string;
    downloadAudio: string;
    availableOffline: string;
    sourceAttribution: string;
    nowPlaying: string;
  };
  adhkar: {
    title: string;
    subtitle: string;
    tasbeehTab: string;
    customTab: string;
    dailyProgress: string;
    addCustom: string;
    resetCounter: string;
    tapToCount: string;
    targetLabel: string;
    completedLabel: string;
  };
  duas: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    quranicBadge: string;
    propheticBadge: string;
    generalBadge: string;
    favoritesOnly: string;
  };
  settings: {
    title: string;
    subtitle: string;
    language: string;
    numerals: string;
    arabicFont: string;
    themeMode: string;
    themesTitle: string;
    transparency: string;
    islandPosition: string;
    accentColor: string;
    reminders: string;
    adhanToggle: string;
    dhikrToggle: string;
    waterToggle: string;
    studyToggle: string;
    eyeRestToggle: string;
    quranReminderToggle: string;
    windowsDesktop: string;
    launchAtStartup: string;
    minimizeToTray: string;
    clearCache: string;
    cacheCleared: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  ar: {
    routes: {
      desktop: 'سطح المكتب',
      checkin: 'المتابعة اليومية',
      tasks: 'المهام',
      habits: 'العادات',
      goals: 'الأهداف',
      analytics: 'التحليلات',
      islamic: 'المركز الإسلامي',
      quran: 'القرآن الكريم',
      reciters: 'القُرّاء والتلاوة',
      adhkar: 'الأذكار والتسبيح',
      duas: 'الأدعية',
      utilities: 'الأدوات',
      settings: 'الإعدادات',
      account: 'الحساب',
    },
    common: {
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      add: 'إضافة',
      edit: 'تعديل',
      search: 'بحث',
      reset: 'إعادة ضبط',
      close: 'إغلاق',
      play: 'تشغيل',
      pause: 'إيقاف مؤقت',
      next: 'التالي',
      previous: 'السابق',
      favorite: 'المفضلة',
      copy: 'نسخ',
      copied: 'تم النسخ',
      done: 'تم',
      loading: 'جارٍ التحميل...',
      offline: 'غير متصل بالإنترنت',
      all: 'الكل',
    },
    island: {
      prayer: 'الصلاة',
      quranAudio: 'التلاوة',
      media: 'الصوتيات',
      focus: 'التركيز',
      alerts: 'التنبيهات',
      nextPrayer: 'الصلاة القادمة',
      countdown: 'الوقت المتبقي',
      nowReciting: 'يتلو الآن',
      remembrance: 'ذكر',
      playChime: 'تجربة الأذان',
      markAllRead: 'تعليم الكل كمقروء',
      allQuiet: 'لا توجد تنبيهات جديدة.',
    },
    desktop: {
      dailyCheckin: 'المتابعة اليومية',
      islamicCenter: 'المركز الإسلامي',
      quranCenter: 'المصحف الشريف',
      tasksCompleted: 'المهام المنجزة',
      habitsToday: 'عادات اليوم',
      prayersLogged: 'الصلوات المسجلة',
      nextPrayer: 'الصلاة القادمة',
      todaysPriorities: 'أولويات اليوم',
      manageAll: 'إدارة الكل',
      dailyHabits: 'العادات اليومية',
      viewStreaks: 'عرض السلاسل',
      prayerSchedule: 'مواقيت الصلاة',
      hydration: 'الماء',
      focusBlock: 'جلسة تركيز',
      companionNotes: 'رسائل الرفيق',
      quickLauncher: 'الوصول السريع',
      localWorkspace: 'وضع محلي',
      supabaseSync: 'مزامنة سحابية',
    },
    quran: {
      title: 'مركز القرآن الكريم',
      subtitle: '١١٤ سورة · ٣٠ جزءاً · ٦٠٤ صفحات بالرسم العثماني الموثق مع الحفظ والمراجعة.',
      surahsTab: 'السور (١١٤)',
      juzTab: 'الأجزاء (٣٠)',
      mushafTab: 'صفحة المصحف (٦٠٤)',
      bookmarksTab: 'العلامات',
      historyTab: 'السجل',
      searchPlaceholder: 'ابحث باسم السورة أو رقم الآية أو كلمة...',
      pageLabel: 'صفحة',
      juzLabel: 'جزء',
      versesLabel: 'آية',
      goToPage: 'انتقال إلى صفحة',
      fontSize: 'حجم الخط',
      nightMode: 'قراءة ليلية',
      showTranslation: 'إظهار الترجمة',
      readingGoal: 'هدف القراءة اليومي',
      lastPosition: 'آخر موضع قراءة',
      markPageRead: 'تسجيل الصفحة كمقروءة',
      verifiedNote: 'يتم جلب النص العثماني الموثق من واجهة AlQuran Cloud العامة مع حفظه محلياً دون أي نصوص مصطنعة.',
      loadSurahBtn: 'فتح',
      mushafApiNote: 'لأسباب قانونية وحفظاً لقدسية المصحف، لا يتم توليد صفحات القرآن بالذكاء الاصطناعي. يمكنك قراءة النص العثماني الكامل بوضوح عالٍ مع عرض المصحف الكلاسيكي.',
    },
    reciters: {
      title: 'مكتبة القرّاء والتلاوة',
      subtitle: 'تلاوات موثقة لكبار القراء مع بحث سريع ومفضلة ومؤقت نوم والتحكم عبر الجزيرة التفاعلية.',
      allReciters: 'جميع القراء',
      favorites: 'المفضلة',
      recentlyPlayed: 'المشغلة مؤخراً',
      searchPlaceholder: 'ابحث باسم القارئ...',
      selectSurah: 'اختر السورة للتلاوة',
      sleepTimer: 'مؤقت النوم',
      speed: 'السرعة',
      repeatSurah: 'تكرار السورة',
      continuousPlay: 'تشغيل متواصل',
      downloadAudio: 'تحميل للاستماع دون اتصال',
      availableOffline: 'متاح للتحميل MP3',
      sourceAttribution: 'مصدر الصوت الموثق: خوادم MP3Quran.net v3 وشبكة Islamic Network CDN.',
      nowPlaying: 'يعمل الآن',
    },
    adhkar: {
      title: 'مركز الأذكار والتسبيح',
      subtitle: 'أذكار موثقة بمصادرها الصحيحة مع عداد تفاعلي ومسبحة رقمية ومجموعات مخصصة.',
      tasbeehTab: 'المسبحة الرقمية',
      customTab: 'أذكاري الخاصة',
      dailyProgress: 'إنجاز اليوم',
      addCustom: 'إضافة ذكر مخصص',
      resetCounter: 'تصفير',
      tapToCount: 'اضغط للتسبيح',
      targetLabel: 'الهدف',
      completedLabel: 'اكتمل',
    },
    duas: {
      title: 'مركز الأدعية المأثورة',
      subtitle: 'أدعية قرآنية ونبوية صحيحة مصنفة مع إمكانية البحث والنسخ والمفضلة.',
      searchPlaceholder: 'ابحث في الأدعية أو المصادر...',
      quranicBadge: 'دعاء قرآني',
      propheticBadge: 'دعاء نبوي صحيح',
      generalBadge: 'دعاء عام',
      favoritesOnly: 'المفضلة فقط',
    },
    settings: {
      title: 'الإعدادات المركزية',
      subtitle: 'تحكم كامل باللغة العربية والإنجليزية والسمات والجزيرة التفاعلية وخيارات سطح مكتب ويندوز.',
      language: 'اللغة والاتجاه',
      numerals: 'نظام الأرقام',
      arabicFont: 'الخط العربي',
      themeMode: 'المظهر',
      themesTitle: 'سمات ريدورا (١٠ سمات)',
      transparency: 'شفافية الزجاج والخلفية',
      islandPosition: 'موضع الجزيرة التفاعلية',
      accentColor: 'اللون المميز',
      reminders: 'التنبيهات والرفيق',
      adhanToggle: 'تنبيه الأذان الصوتي',
      dhikrToggle: 'أذكار ذكية في الجزيرة',
      waterToggle: 'تذكير شرب الماء',
      studyToggle: 'تذكير الدراسة والتركيز',
      eyeRestToggle: 'تذكير راحة العينين (20-20-20)',
      quranReminderToggle: 'تذكير ورد القرآن اليومي',
      windowsDesktop: 'تكامل سطح مكتب ويندوز (Tauri)',
      launchAtStartup: 'التشغيل عند بدء ويندوز (بموافقة المستخدم)',
      minimizeToTray: 'التصغير إلى شريط النظام',
      clearCache: 'مسح الذاكرة المؤقتة للقرآن',
      cacheCleared: 'تم مسح الذاكرة المؤقتة بنجاح.',
    },
  },
  en: {
    routes: {
      desktop: 'Desktop',
      checkin: 'Check-in',
      tasks: 'Tasks',
      habits: 'Habits',
      goals: 'Goals',
      analytics: 'Analytics',
      islamic: 'Islamic',
      quran: 'Quran',
      reciters: 'Reciters',
      adhkar: 'Adhkar',
      duas: 'Duas',
      utilities: 'Utilities',
      settings: 'Settings',
      account: 'Account',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      add: 'Add',
      edit: 'Edit',
      search: 'Search',
      reset: 'Reset',
      close: 'Close',
      play: 'Play',
      pause: 'Pause',
      next: 'Next',
      previous: 'Previous',
      favorite: 'Favorite',
      copy: 'Copy',
      copied: 'Copied',
      done: 'Done',
      loading: 'Loading...',
      offline: 'Offline',
      all: 'All',
    },
    island: {
      prayer: 'Prayer',
      quranAudio: 'Quran',
      media: 'Media',
      focus: 'Focus',
      alerts: 'Alerts',
      nextPrayer: 'Next prayer',
      countdown: 'Countdown',
      nowReciting: 'Now reciting',
      remembrance: 'Remembrance',
      playChime: 'Play Chime',
      markAllRead: 'Mark all read',
      allQuiet: 'All quiet for now.',
    },
    desktop: {
      dailyCheckin: 'Daily Check-in',
      islamicCenter: 'Islamic Center',
      quranCenter: 'Quran Center',
      tasksCompleted: 'Tasks Completed',
      habitsToday: 'Habits Today',
      prayersLogged: 'Prayers Logged',
      nextPrayer: 'Next Prayer',
      todaysPriorities: "Today's Priorities",
      manageAll: 'Manage all',
      dailyHabits: 'Daily Habits',
      viewStreaks: 'View streaks',
      prayerSchedule: 'Prayer Schedule',
      hydration: 'Hydration',
      focusBlock: 'Focus Block',
      companionNotes: 'Companion Notes',
      quickLauncher: 'Quick Launcher',
      localWorkspace: 'Local Workspace',
      supabaseSync: 'Supabase Sync',
    },
    quran: {
      title: 'Quran Center',
      subtitle: '114 Surahs · 30 Juz · 604 verified Uthmani Mushaf pages with offline caching and bookmarks.',
      surahsTab: 'Surahs (114)',
      juzTab: 'Juz (30)',
      mushafTab: 'Mushaf (604)',
      bookmarksTab: 'Bookmarks',
      historyTab: 'History',
      searchPlaceholder: 'Search Surah name, verse number, or words...',
      pageLabel: 'Page',
      juzLabel: 'Juz',
      versesLabel: 'ayahs',
      goToPage: 'Go to page',
      fontSize: 'Font size',
      nightMode: 'Night reading',
      showTranslation: 'Show translation',
      readingGoal: 'Daily reading goal',
      lastPosition: 'Last reading position',
      markPageRead: 'Mark page read',
      verifiedNote: 'Verified Uthmani script fetched from public AlQuran Cloud API and cached locally — zero fabricated Quranic text.',
      loadSurahBtn: 'Open',
      mushafApiNote: 'To preserve authenticity and respect licensing, Quran pages are never AI-generated. Use the verified Uthmani folio viewer rendered cleanly in classical calligraphy.',
    },
    reciters: {
      title: 'Quran Reciters Library',
      subtitle: 'Expandable library of verified reciters with continuous playback, sleep timer, waveform, and Dynamic Island sync.',
      allReciters: 'All Reciters',
      favorites: 'Favorites',
      recentlyPlayed: 'Recently Played',
      searchPlaceholder: 'Search reciter name...',
      selectSurah: 'Choose Surah to play',
      sleepTimer: 'Sleep timer',
      speed: 'Speed',
      repeatSurah: 'Repeat Surah',
      continuousPlay: 'Continuous play',
      downloadAudio: 'Download MP3',
      availableOffline: 'Direct MP3 available',
      sourceAttribution: 'Verified audio sources: MP3Quran.net API v3 & Islamic Network CDN.',
      nowPlaying: 'Now Playing',
    },
    adhkar: {
      title: 'Adhkar & Digital Tasbeeh',
      subtitle: 'Authentic remembrance across 14 categories with references, counters, favorites, and custom collections.',
      tasbeehTab: 'Digital Tasbeeh',
      customTab: 'My Collections',
      dailyProgress: "Today's progress",
      addCustom: 'Add custom Dhikr',
      resetCounter: 'Reset',
      tapToCount: 'Tap to count',
      targetLabel: 'Target',
      completedLabel: 'Completed',
    },
    duas: {
      title: 'Duas Center',
      subtitle: 'Categorized Quranic, authentic Prophetic, and general supplications with search, copy, and favorites.',
      searchPlaceholder: 'Search Duas or references...',
      quranicBadge: 'Quranic Dua',
      propheticBadge: 'Authentic Prophetic',
      generalBadge: 'General Supplication',
      favoritesOnly: 'Favorites only',
    },
    settings: {
      title: 'Central Settings',
      subtitle: 'Configure Arabic/English language, RTL/LTR layout, 10 premium themes, Dynamic Island position, and Windows desktop behavior.',
      language: 'Language & Direction',
      numerals: 'Numeral System',
      arabicFont: 'Arabic Font',
      themeMode: 'Appearance',
      themesTitle: 'REDORA Themes (10)',
      transparency: 'Wallpaper & Glass Depth',
      islandPosition: 'Dynamic Island Position',
      accentColor: 'Custom Accent',
      reminders: 'Reminders & Companion',
      adhanToggle: 'Adhan chime alerts',
      dhikrToggle: 'Smart Dhikr in Island',
      waterToggle: 'Water reminders',
      studyToggle: 'Study reminders',
      eyeRestToggle: 'Eye-rest reminders (20-20-20)',
      quranReminderToggle: 'Daily Quran reminders',
      windowsDesktop: 'Windows Desktop Integration (Tauri)',
      launchAtStartup: 'Launch at Windows startup (permission-gated)',
      minimizeToTray: 'Minimize to system tray',
      clearCache: 'Clear cached Quran pages',
      cacheCleared: 'Local Quran cache cleared.',
    },
  },
};

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function formatNum(value: number | string, system: NumeralSystem): string {
  const s = String(value);
  if (system !== 'arabic') return s;
  return s.replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

/** Normalize Arabic text for forgiving search (strips tashkeel & unifies alef/ya/ta marbuta). */
export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}
