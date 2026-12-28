// Complete 114-Surah index, 30-Juz index, and 604-page Mushaf metadata
// Sourced from standard Madinah Mushaf layout; text fetched from AlQuran Cloud API v1 (quran-uthmani).

export interface SurahMeta {
  number: number;
  nameAr: string;
  nameEn: string;
  meaningEn: string;
  ayahs: number;
  type: 'Meccan' | 'Medinan';
  startPage: number;
  juz: number;
}

export interface JuzMeta {
  number: number;
  nameAr: string;
  nameEn: string;
  startSurah: number;
  startAyah: number;
  startPage: number;
}

export const ALL_SURAHS: SurahMeta[] = [
  { number: 1, nameAr: 'الفاتحة', nameEn: 'Al-Fatihah', meaningEn: 'The Opening', ayahs: 7, type: 'Meccan', startPage: 1, juz: 1 },
  { number: 2, nameAr: 'البقرة', nameEn: 'Al-Baqarah', meaningEn: 'The Cow', ayahs: 286, type: 'Medinan', startPage: 2, juz: 1 },
  { number: 3, nameAr: 'آل عمران', nameEn: 'Ali Imran', meaningEn: 'Family of Imran', ayahs: 200, type: 'Medinan', startPage: 50, juz: 3 },
  { number: 4, nameAr: 'النساء', nameEn: 'An-Nisa', meaningEn: 'The Women', ayahs: 176, type: 'Medinan', startPage: 77, juz: 4 },
  { number: 5, nameAr: 'المائدة', nameEn: 'Al-Maidah', meaningEn: 'The Table Spread', ayahs: 120, type: 'Medinan', startPage: 106, juz: 6 },
  { number: 6, nameAr: 'الأنعام', nameEn: 'Al-Anam', meaningEn: 'The Cattle', ayahs: 165, type: 'Meccan', startPage: 128, juz: 7 },
  { number: 7, nameAr: 'الأعراف', nameEn: 'Al-Araf', meaningEn: 'The Heights', ayahs: 206, type: 'Meccan', startPage: 151, juz: 8 },
  { number: 8, nameAr: 'الأنفال', nameEn: 'Al-Anfal', meaningEn: 'The Spoils of War', ayahs: 75, type: 'Medinan', startPage: 177, juz: 9 },
  { number: 9, nameAr: 'التوبة', nameEn: 'At-Tawbah', meaningEn: 'The Repentance', ayahs: 129, type: 'Medinan', startPage: 187, juz: 10 },
  { number: 10, nameAr: 'يونس', nameEn: 'Yunus', meaningEn: 'Jonah', ayahs: 109, type: 'Meccan', startPage: 208, juz: 11 },
  { number: 11, nameAr: 'هود', nameEn: 'Hud', meaningEn: 'Hud', ayahs: 123, type: 'Meccan', startPage: 221, juz: 11 },
  { number: 12, nameAr: 'يوسف', nameEn: 'Yusuf', meaningEn: 'Joseph', ayahs: 111, type: 'Meccan', startPage: 235, juz: 12 },
  { number: 13, nameAr: 'الرعد', nameEn: 'Ar-Rad', meaningEn: 'The Thunder', ayahs: 43, type: 'Medinan', startPage: 249, juz: 13 },
  { number: 14, nameAr: 'إبراهيم', nameEn: 'Ibrahim', meaningEn: 'Abraham', ayahs: 52, type: 'Meccan', startPage: 255, juz: 13 },
  { number: 15, nameAr: 'الحجر', nameEn: 'Al-Hijr', meaningEn: 'The Rocky Tract', ayahs: 99, type: 'Meccan', startPage: 262, juz: 14 },
  { number: 16, nameAr: 'النحل', nameEn: 'An-Nahl', meaningEn: 'The Bee', ayahs: 128, type: 'Meccan', startPage: 267, juz: 14 },
  { number: 17, nameAr: 'الإسراء', nameEn: 'Al-Isra', meaningEn: 'The Night Journey', ayahs: 111, type: 'Meccan', startPage: 282, juz: 15 },
  { number: 18, nameAr: 'الكهف', nameEn: 'Al-Kahf', meaningEn: 'The Cave', ayahs: 110, type: 'Meccan', startPage: 293, juz: 15 },
  { number: 19, nameAr: 'مريم', nameEn: 'Maryam', meaningEn: 'Mary', ayahs: 98, type: 'Meccan', startPage: 305, juz: 16 },
  { number: 20, nameAr: 'طه', nameEn: 'Taha', meaningEn: 'Ta-Ha', ayahs: 135, type: 'Meccan', startPage: 312, juz: 16 },
  { number: 21, nameAr: 'الأنبياء', nameEn: 'Al-Anbiya', meaningEn: 'The Prophets', ayahs: 112, type: 'Meccan', startPage: 322, juz: 17 },
  { number: 22, nameAr: 'الحج', nameEn: 'Al-Hajj', meaningEn: 'The Pilgrimage', ayahs: 78, type: 'Medinan', startPage: 332, juz: 17 },
  { number: 23, nameAr: 'المؤمنون', nameEn: 'Al-Muminun', meaningEn: 'The Believers', ayahs: 118, type: 'Meccan', startPage: 342, juz: 18 },
  { number: 24, nameAr: 'النور', nameEn: 'An-Nur', meaningEn: 'The Light', ayahs: 64, type: 'Medinan', startPage: 350, juz: 18 },
  { number: 25, nameAr: 'الفرقان', nameEn: 'Al-Furqan', meaningEn: 'The Criterion', ayahs: 77, type: 'Meccan', startPage: 359, juz: 18 },
  { number: 26, nameAr: 'الشعراء', nameEn: 'Ash-Shuara', meaningEn: 'The Poets', ayahs: 227, type: 'Meccan', startPage: 367, juz: 19 },
  { number: 27, nameAr: 'النمل', nameEn: 'An-Naml', meaningEn: 'The Ant', ayahs: 93, type: 'Meccan', startPage: 377, juz: 19 },
  { number: 28, nameAr: 'القصص', nameEn: 'Al-Qasas', meaningEn: 'The Stories', ayahs: 88, type: 'Meccan', startPage: 385, juz: 20 },
  { number: 29, nameAr: 'العنكبوت', nameEn: 'Al-Ankabut', meaningEn: 'The Spider', ayahs: 69, type: 'Meccan', startPage: 396, juz: 20 },
  { number: 30, nameAr: 'الروم', nameEn: 'Ar-Rum', meaningEn: 'The Romans', ayahs: 60, type: 'Meccan', startPage: 404, juz: 21 },
  { number: 31, nameAr: 'لقمان', nameEn: 'Luqman', meaningEn: 'Luqman', ayahs: 34, type: 'Meccan', startPage: 411, juz: 21 },
  { number: 32, nameAr: 'السجدة', nameEn: 'As-Sajdah', meaningEn: 'The Prostration', ayahs: 30, type: 'Meccan', startPage: 415, juz: 21 },
  { number: 33, nameAr: 'الأحزاب', nameEn: 'Al-Ahzab', meaningEn: 'The Combined Forces', ayahs: 73, type: 'Medinan', startPage: 418, juz: 21 },
  { number: 34, nameAr: 'سبأ', nameEn: 'Saba', meaningEn: 'Sheba', ayahs: 54, type: 'Meccan', startPage: 428, juz: 22 },
  { number: 35, nameAr: 'فاطر', nameEn: 'Fatir', meaningEn: 'Originator', ayahs: 45, type: 'Meccan', startPage: 434, juz: 22 },
  { number: 36, nameAr: 'يس', nameEn: 'Ya-Sin', meaningEn: 'Ya Sin', ayahs: 83, type: 'Meccan', startPage: 440, juz: 22 },
  { number: 37, nameAr: 'الصافات', nameEn: 'As-Saffat', meaningEn: 'Those Drawn Up in Ranks', ayahs: 182, type: 'Meccan', startPage: 446, juz: 23 },
  { number: 38, nameAr: 'ص', nameEn: 'Sad', meaningEn: 'The Letter Sad', ayahs: 88, type: 'Meccan', startPage: 453, juz: 23 },
  { number: 39, nameAr: 'الزمر', nameEn: 'Az-Zumar', meaningEn: 'The Troops', ayahs: 75, type: 'Meccan', startPage: 458, juz: 23 },
  { number: 40, nameAr: 'غافر', nameEn: 'Ghafir', meaningEn: 'The Forgiver', ayahs: 85, type: 'Meccan', startPage: 467, juz: 24 },
  { number: 41, nameAr: 'فصلت', nameEn: 'Fussilat', meaningEn: 'Explained in Detail', ayahs: 54, type: 'Meccan', startPage: 477, juz: 24 },
  { number: 42, nameAr: 'الشورى', nameEn: 'Ash-Shuraa', meaningEn: 'The Consultation', ayahs: 53, type: 'Meccan', startPage: 483, juz: 25 },
  { number: 43, nameAr: 'الزخرف', nameEn: 'Az-Zukhruf', meaningEn: 'Ornaments of Gold', ayahs: 89, type: 'Meccan', startPage: 489, juz: 25 },
  { number: 44, nameAr: 'الدخان', nameEn: 'Ad-Dukhan', meaningEn: 'The Smoke', ayahs: 59, type: 'Meccan', startPage: 496, juz: 25 },
  { number: 45, nameAr: 'الجاثية', nameEn: 'Al-Jathiyah', meaningEn: 'The Crouching', ayahs: 37, type: 'Meccan', startPage: 499, juz: 25 },
  { number: 46, nameAr: 'الأحقاف', nameEn: 'Al-Ahqaf', meaningEn: 'The Wind-Curved Sandhills', ayahs: 35, type: 'Meccan', startPage: 502, juz: 26 },
  { number: 47, nameAr: 'محمد', nameEn: 'Muhammad', meaningEn: 'Muhammad', ayahs: 38, type: 'Medinan', startPage: 507, juz: 26 },
  { number: 48, nameAr: 'الفتح', nameEn: 'Al-Fath', meaningEn: 'The Victory', ayahs: 29, type: 'Medinan', startPage: 511, juz: 26 },
  { number: 49, nameAr: 'الحجرات', nameEn: 'Al-Hujurat', meaningEn: 'The Rooms', ayahs: 18, type: 'Medinan', startPage: 515, juz: 26 },
  { number: 50, nameAr: 'ق', nameEn: 'Qaf', meaningEn: 'The Letter Qaf', ayahs: 45, type: 'Meccan', startPage: 518, juz: 26 },
  { number: 51, nameAr: 'الذاريات', nameEn: 'Adh-Dhariyat', meaningEn: 'The Winnowing Winds', ayahs: 60, type: 'Meccan', startPage: 520, juz: 26 },
  { number: 52, nameAr: 'الطور', nameEn: 'At-Tur', meaningEn: 'The Mount', ayahs: 49, type: 'Meccan', startPage: 523, juz: 27 },
  { number: 53, nameAr: 'النجم', nameEn: 'An-Najm', meaningEn: 'The Star', ayahs: 62, type: 'Meccan', startPage: 526, juz: 27 },
  { number: 54, nameAr: 'القمر', nameEn: 'Al-Qamar', meaningEn: 'The Moon', ayahs: 55, type: 'Meccan', startPage: 528, juz: 27 },
  { number: 55, nameAr: 'الرحمن', nameEn: 'Ar-Rahman', meaningEn: 'The Beneficent', ayahs: 78, type: 'Medinan', startPage: 531, juz: 27 },
  { number: 56, nameAr: 'الواقعة', nameEn: 'Al-Waqiah', meaningEn: 'The Inevitable', ayahs: 96, type: 'Meccan', startPage: 534, juz: 27 },
  { number: 57, nameAr: 'الحديد', nameEn: 'Al-Hadid', meaningEn: 'The Iron', ayahs: 29, type: 'Medinan', startPage: 537, juz: 27 },
  { number: 58, nameAr: 'المجادلة', nameEn: 'Al-Mujadila', meaningEn: 'The Pleading Woman', ayahs: 22, type: 'Medinan', startPage: 542, juz: 28 },
  { number: 59, nameAr: 'الحشر', nameEn: 'Al-Hashr', meaningEn: 'The Exile', ayahs: 24, type: 'Medinan', startPage: 545, juz: 28 },
  { number: 60, nameAr: 'الممتحنة', nameEn: 'Al-Mumtahanah', meaningEn: 'She That Is Examined', ayahs: 13, type: 'Medinan', startPage: 549, juz: 28 },
  { number: 61, nameAr: 'الصف', nameEn: 'As-Saf', meaningEn: 'The Ranks', ayahs: 14, type: 'Medinan', startPage: 551, juz: 28 },
  { number: 62, nameAr: 'الجمعة', nameEn: 'Al-Jumuah', meaningEn: 'Friday', ayahs: 11, type: 'Medinan', startPage: 553, juz: 28 },
  { number: 63, nameAr: 'المنافقون', nameEn: 'Al-Munafiqun', meaningEn: 'The Hypocrites', ayahs: 11, type: 'Medinan', startPage: 554, juz: 28 },
  { number: 64, nameAr: 'التغابن', nameEn: 'At-Taghabun', meaningEn: 'Mutual Disillusion', ayahs: 18, type: 'Medinan', startPage: 556, juz: 28 },
  { number: 65, nameAr: 'الطلاق', nameEn: 'At-Talaq', meaningEn: 'Divorce', ayahs: 12, type: 'Medinan', startPage: 558, juz: 28 },
  { number: 66, nameAr: 'التحريم', nameEn: 'At-Tahrim', meaningEn: 'The Prohibition', ayahs: 12, type: 'Medinan', startPage: 560, juz: 28 },
  { number: 67, nameAr: 'الملك', nameEn: 'Al-Mulk', meaningEn: 'The Sovereignty', ayahs: 30, type: 'Meccan', startPage: 562, juz: 29 },
  { number: 68, nameAr: 'القلم', nameEn: 'Al-Qalam', meaningEn: 'The Pen', ayahs: 52, type: 'Meccan', startPage: 564, juz: 29 },
  { number: 69, nameAr: 'الحاقة', nameEn: 'Al-Haqqah', meaningEn: 'The Reality', ayahs: 52, type: 'Meccan', startPage: 566, juz: 29 },
  { number: 70, nameAr: 'المعارج', nameEn: 'Al-Maarij', meaningEn: 'The Ascending Stairways', ayahs: 44, type: 'Meccan', startPage: 568, juz: 29 },
  { number: 71, nameAr: 'نوح', nameEn: 'Nuh', meaningEn: 'Noah', ayahs: 28, type: 'Meccan', startPage: 570, juz: 29 },
  { number: 72, nameAr: 'الجن', nameEn: 'Al-Jinn', meaningEn: 'The Jinn', ayahs: 28, type: 'Meccan', startPage: 572, juz: 29 },
  { number: 73, nameAr: 'المزمل', nameEn: 'Al-Muzzammil', meaningEn: 'The Enshrouded One', ayahs: 20, type: 'Meccan', startPage: 574, juz: 29 },
  { number: 74, nameAr: 'المدثر', nameEn: 'Al-Muddaththir', meaningEn: 'The Cloaked One', ayahs: 56, type: 'Meccan', startPage: 575, juz: 29 },
  { number: 75, nameAr: 'القيامة', nameEn: 'Al-Qiyamah', meaningEn: 'The Resurrection', ayahs: 40, type: 'Meccan', startPage: 577, juz: 29 },
  { number: 76, nameAr: 'الإنسان', nameEn: 'Al-Insan', meaningEn: 'Man', ayahs: 31, type: 'Medinan', startPage: 578, juz: 29 },
  { number: 77, nameAr: 'المرسلات', nameEn: 'Al-Mursalat', meaningEn: 'The Emissaries', ayahs: 50, type: 'Meccan', startPage: 580, juz: 29 },
  { number: 78, nameAr: 'النبأ', nameEn: 'An-Naba', meaningEn: 'The Tidings', ayahs: 40, type: 'Meccan', startPage: 582, juz: 30 },
  { number: 79, nameAr: 'النازعات', nameEn: 'An-Naziat', meaningEn: 'Those Who Drag Forth', ayahs: 46, type: 'Meccan', startPage: 583, juz: 30 },
  { number: 80, nameAr: 'عبس', nameEn: 'Abasa', meaningEn: 'He Frowned', ayahs: 42, type: 'Meccan', startPage: 585, juz: 30 },
  { number: 81, nameAr: 'التكوير', nameEn: 'At-Takwir', meaningEn: 'The Overthrowing', ayahs: 29, type: 'Meccan', startPage: 586, juz: 30 },
  { number: 82, nameAr: 'الانفطار', nameEn: 'Al-Infitar', meaningEn: 'The Cleaving', ayahs: 19, type: 'Meccan', startPage: 587, juz: 30 },
  { number: 83, nameAr: 'المطففين', nameEn: 'Al-Mutaffifin', meaningEn: 'Defrauding', ayahs: 36, type: 'Meccan', startPage: 587, juz: 30 },
  { number: 84, nameAr: 'الانشقاق', nameEn: 'Al-Inshiqaq', meaningEn: 'The Splitting Open', ayahs: 25, type: 'Meccan', startPage: 589, juz: 30 },
  { number: 85, nameAr: 'البروج', nameEn: 'Al-Buruj', meaningEn: 'The Constellations', ayahs: 22, type: 'Meccan', startPage: 590, juz: 30 },
  { number: 86, nameAr: 'الطارق', nameEn: 'At-Tariq', meaningEn: 'The Morning Star', ayahs: 17, type: 'Meccan', startPage: 591, juz: 30 },
  { number: 87, nameAr: 'الأعلى', nameEn: 'Al-Ala', meaningEn: 'The Most High', ayahs: 19, type: 'Meccan', startPage: 591, juz: 30 },
  { number: 88, nameAr: 'الغاشية', nameEn: 'Al-Ghashiyah', meaningEn: 'The Overwhelming', ayahs: 26, type: 'Meccan', startPage: 592, juz: 30 },
  { number: 89, nameAr: 'الفجر', nameEn: 'Al-Fajr', meaningEn: 'The Dawn', ayahs: 30, type: 'Meccan', startPage: 593, juz: 30 },
  { number: 90, nameAr: 'البلد', nameEn: 'Al-Balad', meaningEn: 'The City', ayahs: 20, type: 'Meccan', startPage: 594, juz: 30 },
  { number: 91, nameAr: 'الشمس', nameEn: 'Ash-Shams', meaningEn: 'The Sun', ayahs: 15, type: 'Meccan', startPage: 595, juz: 30 },
  { number: 92, nameAr: 'الليل', nameEn: 'Al-Layl', meaningEn: 'The Night', ayahs: 21, type: 'Meccan', startPage: 595, juz: 30 },
  { number: 93, nameAr: 'الضحى', nameEn: 'Ad-Duhaa', meaningEn: 'The Morning Hours', ayahs: 11, type: 'Meccan', startPage: 596, juz: 30 },
  { number: 94, nameAr: 'الشرح', nameEn: 'Ash-Sharh', meaningEn: 'The Relief', ayahs: 8, type: 'Meccan', startPage: 596, juz: 30 },
  { number: 95, nameAr: 'التين', nameEn: 'At-Tin', meaningEn: 'The Fig', ayahs: 8, type: 'Meccan', startPage: 597, juz: 30 },
  { number: 96, nameAr: 'العلق', nameEn: 'Al-Alaq', meaningEn: 'The Clot', ayahs: 19, type: 'Meccan', startPage: 597, juz: 30 },
  { number: 97, nameAr: 'القدر', nameEn: 'Al-Qadr', meaningEn: 'The Power', ayahs: 5, type: 'Meccan', startPage: 598, juz: 30 },
  { number: 98, nameAr: 'البينة', nameEn: 'Al-Bayyinah', meaningEn: 'The Clear Proof', ayahs: 8, type: 'Medinan', startPage: 598, juz: 30 },
  { number: 99, nameAr: 'الزلزلة', nameEn: 'Az-Zalzalah', meaningEn: 'The Earthquake', ayahs: 8, type: 'Medinan', startPage: 599, juz: 30 },
  { number: 100, nameAr: 'العاديات', nameEn: 'Al-Adiyat', meaningEn: 'The Courser', ayahs: 11, type: 'Meccan', startPage: 599, juz: 30 },
  { number: 101, nameAr: 'القارعة', nameEn: 'Al-Qariah', meaningEn: 'The Calamity', ayahs: 11, type: 'Meccan', startPage: 600, juz: 30 },
  { number: 102, nameAr: 'التكاثر', nameEn: 'At-Takathur', meaningEn: 'Rivalry in Increase', ayahs: 8, type: 'Meccan', startPage: 600, juz: 30 },
  { number: 103, nameAr: 'العصر', nameEn: 'Al-Asr', meaningEn: 'The Declining Day', ayahs: 3, type: 'Meccan', startPage: 601, juz: 30 },
  { number: 104, nameAr: 'الهمزة', nameEn: 'Al-Humazah', meaningEn: 'The Traducer', ayahs: 9, type: 'Meccan', startPage: 601, juz: 30 },
  { number: 105, nameAr: 'الفيل', nameEn: 'Al-Fil', meaningEn: 'The Elephant', ayahs: 5, type: 'Meccan', startPage: 601, juz: 30 },
  { number: 106, nameAr: 'قريش', nameEn: 'Quraysh', meaningEn: 'Quraysh', ayahs: 4, type: 'Meccan', startPage: 602, juz: 30 },
  { number: 107, nameAr: 'الماعون', nameEn: 'Al-Maun', meaningEn: 'Small Kindnesses', ayahs: 7, type: 'Meccan', startPage: 602, juz: 30 },
  { number: 108, nameAr: 'الكوثر', nameEn: 'Al-Kawthar', meaningEn: 'Abundance', ayahs: 3, type: 'Meccan', startPage: 602, juz: 30 },
  { number: 109, nameAr: 'الكافرون', nameEn: 'Al-Kafirun', meaningEn: 'The Disbelievers', ayahs: 6, type: 'Meccan', startPage: 603, juz: 30 },
  { number: 110, nameAr: 'النصر', nameEn: 'An-Nasr', meaningEn: 'Divine Support', ayahs: 3, type: 'Medinan', startPage: 603, juz: 30 },
  { number: 111, nameAr: 'المسد', nameEn: 'Al-Masad', meaningEn: 'The Palm Fiber', ayahs: 5, type: 'Meccan', startPage: 603, juz: 30 },
  { number: 112, nameAr: 'الإخلاص', nameEn: 'Al-Ikhlas', meaningEn: 'The Sincerity', ayahs: 4, type: 'Meccan', startPage: 604, juz: 30 },
  { number: 113, nameAr: 'الفلق', nameEn: 'Al-Falaq', meaningEn: 'The Daybreak', ayahs: 5, type: 'Meccan', startPage: 604, juz: 30 },
  { number: 114, nameAr: 'الناس', nameEn: 'An-Nas', meaningEn: 'Mankind', ayahs: 6, type: 'Meccan', startPage: 604, juz: 30 },
];

export const ALL_JUZ: JuzMeta[] = [
  { number: 1, nameAr: 'الجزء الأول', nameEn: 'Juz 1', startSurah: 1, startAyah: 1, startPage: 1 },
  { number: 2, nameAr: 'الجزء الثاني', nameEn: 'Juz 2', startSurah: 2, startAyah: 142, startPage: 22 },
  { number: 3, nameAr: 'الجزء الثالث', nameEn: 'Juz 3', startSurah: 2, startAyah: 253, startPage: 42 },
  { number: 4, nameAr: 'الجزء الرابع', nameEn: 'Juz 4', startSurah: 3, startAyah: 93, startPage: 62 },
  { number: 5, nameAr: 'الجزء الخامس', nameEn: 'Juz 5', startSurah: 4, startAyah: 24, startPage: 82 },
  { number: 6, nameAr: 'الجزء السادس', nameEn: 'Juz 6', startSurah: 4, startAyah: 148, startPage: 102 },
  { number: 7, nameAr: 'الجزء السابع', nameEn: 'Juz 7', startSurah: 5, startAyah: 82, startPage: 121 },
  { number: 8, nameAr: 'الجزء الثامن', nameEn: 'Juz 8', startSurah: 6, startAyah: 111, startPage: 142 },
  { number: 9, nameAr: 'الجزء التاسع', nameEn: 'Juz 9', startSurah: 7, startAyah: 88, startPage: 162 },
  { number: 10, nameAr: 'الجزء العاشر', nameEn: 'Juz 10', startSurah: 8, startAyah: 41, startPage: 182 },
  { number: 11, nameAr: 'الجزء الحادي عشر', nameEn: 'Juz 11', startSurah: 9, startAyah: 93, startPage: 201 },
  { number: 12, nameAr: 'الجزء الثاني عشر', nameEn: 'Juz 12', startSurah: 11, startAyah: 6, startPage: 222 },
  { number: 13, nameAr: 'الجزء الثالث عشر', nameEn: 'Juz 13', startSurah: 12, startAyah: 53, startPage: 242 },
  { number: 14, nameAr: 'الجزء الرابع عشر', nameEn: 'Juz 14', startSurah: 15, startAyah: 1, startPage: 262 },
  { number: 15, nameAr: 'الجزء الخامس عشر', nameEn: 'Juz 15', startSurah: 17, startAyah: 1, startPage: 282 },
  { number: 16, nameAr: 'الجزء السادس عشر', nameEn: 'Juz 16', startSurah: 18, startAyah: 75, startPage: 302 },
  { number: 17, nameAr: 'الجزء السابع عشر', nameEn: 'Juz 17', startSurah: 21, startAyah: 1, startPage: 322 },
  { number: 18, nameAr: 'الجزء الثامن عشر', nameEn: 'Juz 18', startSurah: 23, startAyah: 1, startPage: 342 },
  { number: 19, nameAr: 'الجزء التاسع عشر', nameEn: 'Juz 19', startSurah: 25, startAyah: 21, startPage: 362 },
  { number: 20, nameAr: 'الجزء العشرون', nameEn: 'Juz 20', startSurah: 27, startAyah: 56, startPage: 382 },
  { number: 21, nameAr: 'الجزء الحادي والعشرون', nameEn: 'Juz 21', startSurah: 29, startAyah: 46, startPage: 402 },
  { number: 22, nameAr: 'الجزء الثاني والعشرون', nameEn: 'Juz 22', startSurah: 33, startAyah: 31, startPage: 422 },
  { number: 23, nameAr: 'الجزء الثالث والعشرون', nameEn: 'Juz 23', startSurah: 36, startAyah: 28, startPage: 442 },
  { number: 24, nameAr: 'الجزء الرابع والعشرون', nameEn: 'Juz 24', startSurah: 39, startAyah: 32, startPage: 462 },
  { number: 25, nameAr: 'الجزء الخامس والعشرون', nameEn: 'Juz 25', startSurah: 41, startAyah: 47, startPage: 482 },
  { number: 26, nameAr: 'الجزء السادس والعشرون', nameEn: 'Juz 26', startSurah: 46, startAyah: 1, startPage: 502 },
  { number: 27, nameAr: 'الجزء السابع والعشرون', nameEn: 'Juz 27', startSurah: 51, startAyah: 31, startPage: 522 },
  { number: 28, nameAr: 'الجزء الثامن والعشرون', nameEn: 'Juz 28', startSurah: 58, startAyah: 1, startPage: 542 },
  { number: 29, nameAr: 'الجزء التاسع والعشرون', nameEn: 'Juz 29', startSurah: 67, startAyah: 1, startPage: 562 },
  { number: 30, nameAr: 'الجزء الثلاثون', nameEn: 'Juz 30', startSurah: 78, startAyah: 1, startPage: 582 },
];

export const QURAN_CACHE_PREFIX = 'redora_quran_cache_v1_';

export function getCachedJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`${QURAN_CACHE_PREFIX}${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function setCachedJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(`${QURAN_CACHE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // storage full
  }
}

export function clearQuranCache(): number {
  let removed = 0;
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(QURAN_CACHE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => {
      localStorage.removeItem(k);
      removed++;
    });
  } catch {
    // ignore
  }
  return removed;
}
