// Additive verified Islamic Content Library:
// - Verified Quranic verses (exact Arabic text, Surah name, verse number)
// - Verified short authentic Hadiths (exact Arabic text, source collection & grading)
// - Unified reader & Dynamic Island rotating feed reusing existing ADHKAR_CATALOG & DUAS_CATALOG

import { ADHKAR_CATALOG, DUAS_CATALOG } from './adhkarDuasCatalog';

export type IslamicLibraryCategory =
  | 'verse'
  | 'quranic_dua'
  | 'dhikr'
  | 'hadith'
  | 'prophetic_dua';

export const ISLAMIC_CATEGORY_LABELS_AR: Record<IslamicLibraryCategory, string> = {
  verse: 'آية قرآنية',
  quranic_dua: 'دعاء قرآني',
  dhikr: 'ذكر',
  hadith: 'حديث شريف',
  prophetic_dua: 'دعاء مأثور',
};

export interface QuranVerseEntry {
  id: string;
  theme:
    | 'remembrance'
    | 'patience'
    | 'gratitude'
    | 'mercy'
    | 'forgiveness'
    | 'trust'
    | 'guidance'
    | 'supplication'
    | 'ease';
  arabic: string;
  meaningEn: string;
  surahAr: string;
  surahEn: string;
  ayahNumber: string; // e.g. '2:152' or '94:5–6'
  referenceAr: string;
  referenceEn: string;
}

export interface AuthenticHadithEntry {
  id: string;
  theme:
    | 'remembrance'
    | 'patience'
    | 'gratitude'
    | 'mercy'
    | 'forgiveness'
    | 'manners'
    | 'prayer'
    | 'supplication'
    | 'salawat';
  arabic: string;
  meaningEn: string;
  sourceAr: string;
  sourceEn: string;
  gradingAr: string;
  gradingEn: string;
}

export interface IslamicLibraryItem {
  id: string;
  category: IslamicLibraryCategory;
  categoryLabelAr: string;
  arabic: string;
  meaningEn: string;
  referenceAr: string;
  referenceEn: string;
  gradingAr?: string;
  gradingEn?: string;
}

export const QURAN_VERSES_COLLECTION: QuranVerseEntry[] = [
  {
    id: 'qv-1',
    theme: 'remembrance',
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    meaningEn: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    surahAr: 'البقرة',
    surahEn: 'Al-Baqarah',
    ayahNumber: '2:152',
    referenceAr: 'سورة البقرة ٢:١٥٢',
    referenceEn: 'Surah Al-Baqarah 2:152',
  },
  {
    id: 'qv-2',
    theme: 'remembrance',
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    meaningEn: 'Unquestionably, by the remembrance of Allah hearts are assured.',
    surahAr: 'الرعد',
    surahEn: 'Ar-Ra‘d',
    ayahNumber: '13:28',
    referenceAr: 'سورة الرعد ١٣:٢٨',
    referenceEn: 'Surah Ar-Ra‘d 13:28',
  },
  {
    id: 'qv-3',
    theme: 'patience',
    arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    meaningEn: 'O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.',
    surahAr: 'البقرة',
    surahEn: 'Al-Baqarah',
    ayahNumber: '2:153',
    referenceAr: 'سورة البقرة ٢:١٥٣',
    referenceEn: 'Surah Al-Baqarah 2:153',
  },
  {
    id: 'qv-4',
    theme: 'gratitude',
    arabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    meaningEn: 'If you are grateful, I will surely increase you [in favor].',
    surahAr: 'إبراهيم',
    surahEn: 'Ibrahim',
    ayahNumber: '14:7',
    referenceAr: 'سورة إبراهيم ١٤:٧',
    referenceEn: 'Surah Ibrahim 14:7',
  },
  {
    id: 'qv-5',
    theme: 'mercy',
    arabic: 'لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا',
    meaningEn: 'Do not despair of the mercy of Allah. Indeed, Allah forgives all sins.',
    surahAr: 'الزمر',
    surahEn: 'Az-Zumar',
    ayahNumber: '39:53',
    referenceAr: 'سورة الزمر ٣٩:٥٣',
    referenceEn: 'Surah Az-Zumar 39:53',
  },
  {
    id: 'qv-6',
    theme: 'mercy',
    arabic: 'وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ',
    meaningEn: 'And My mercy encompasses all things.',
    surahAr: 'الأعراف',
    surahEn: 'Al-A‘raf',
    ayahNumber: '7:156',
    referenceAr: 'سورة الأعراف ٧:١٥٦',
    referenceEn: 'Surah Al-A‘raf 7:156',
  },
  {
    id: 'qv-7',
    theme: 'ease',
    arabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    meaningEn: 'Allah does not charge a soul except [with that within] its capacity.',
    surahAr: 'البقرة',
    surahEn: 'Al-Baqarah',
    ayahNumber: '2:286',
    referenceAr: 'سورة البقرة ٢:٢٨٦',
    referenceEn: 'Surah Al-Baqarah 2:286',
  },
  {
    id: 'qv-8',
    theme: 'ease',
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    meaningEn: 'For indeed, with hardship will be ease. Indeed, with hardship will be ease.',
    surahAr: 'الشرح',
    surahEn: 'Ash-Sharh',
    ayahNumber: '94:5–6',
    referenceAr: 'سورة الشرح ٩٤:٥–٦',
    referenceEn: 'Surah Ash-Sharh 94:5–6',
  },
  {
    id: 'qv-9',
    theme: 'trust',
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    meaningEn: 'And whoever relies upon Allah – then He is sufficient for him.',
    surahAr: 'الطلاق',
    surahEn: 'At-Talaq',
    ayahNumber: '65:3',
    referenceAr: 'سورة الطلاق ٦٥:٣',
    referenceEn: 'Surah At-Talaq 65:3',
  },
  {
    id: 'qv-10',
    theme: 'trust',
    arabic: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا',
    meaningEn: 'And whoever fears Allah – He will make for him a way out.',
    surahAr: 'الطلاق',
    surahEn: 'At-Talaq',
    ayahNumber: '65:2',
    referenceAr: 'سورة الطلاق ٦٥:٢',
    referenceEn: 'Surah At-Talaq 65:2',
  },
  {
    id: 'qv-11',
    theme: 'supplication',
    arabic: 'وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ',
    meaningEn: 'And your Lord says, "Call upon Me; I will respond to you."',
    surahAr: 'غافر',
    surahEn: 'Ghafir',
    ayahNumber: '40:60',
    referenceAr: 'سورة غافر ٤٠:٦٠',
    referenceEn: 'Surah Ghafir 40:60',
  },
  {
    id: 'qv-12',
    theme: 'supplication',
    arabic: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
    meaningEn: 'And when My servants ask you concerning Me – indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.',
    surahAr: 'البقرة',
    surahEn: 'Al-Baqarah',
    ayahNumber: '2:186',
    referenceAr: 'سورة البقرة ٢:١٨٦',
    referenceEn: 'Surah Al-Baqarah 2:186',
  },
  {
    id: 'qv-13',
    theme: 'guidance',
    arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
    meaningEn: 'Guide us to the straight path.',
    surahAr: 'الفاتحة',
    surahEn: 'Al-Fatihah',
    ayahNumber: '1:6',
    referenceAr: 'سورة الفاتحة ١:٦',
    referenceEn: 'Surah Al-Fatihah 1:6',
  },
  {
    id: 'qv-14',
    theme: 'forgiveness',
    arabic: 'فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّارًا',
    meaningEn: 'And said, "Ask forgiveness of your Lord. Indeed, He is ever a Perpetual Forgiver."',
    surahAr: 'نوح',
    surahEn: 'Nuh',
    ayahNumber: '71:10',
    referenceAr: 'سورة نوح ٧١:١٠',
    referenceEn: 'Surah Nuh 71:10',
  },
  {
    id: 'qv-15',
    theme: 'trust',
    arabic: 'فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ ۚ إِنَّ اللَّهَ يُحِبُّ الْمُتَوَكِّلِينَ',
    meaningEn: 'And when you have decided, then rely upon Allah. Indeed, Allah loves those who rely upon Him.',
    surahAr: 'آل عمران',
    surahEn: 'Ali Imran',
    ayahNumber: '3:159',
    referenceAr: 'سورة آل عمران ٣:١٥٩',
    referenceEn: 'Surah Ali Imran 3:159',
  },
];

export const AUTHENTIC_HADITH_COLLECTION: AuthenticHadithEntry[] = [
  {
    id: 'hd-1',
    theme: 'remembrance',
    arabic: 'مَثَلُ الَّذِي يَذْكُرُ رَبَّهُ وَالَّذِي لَا يَذْكُرُ رَبَّهُ، مَثَلُ الْحَيِّ وَالْمَيِّتِ',
    meaningEn: 'The example of the one who remembers his Lord and the one who does not is like that of the living and the dead.',
    sourceAr: 'صحيح البخاري',
    sourceEn: 'Sahih al-Bukhari',
    gradingAr: 'صحيح',
    gradingEn: 'Sahih',
  },
  {
    id: 'hd-2',
    theme: 'remembrance',
    arabic: 'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَٰنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    meaningEn: 'Two words are light on the tongue, heavy on the Scale, and beloved to the Most Merciful: SubhanAllahi wa bihamdihi, SubhanAllahil-‘Azim.',
    sourceAr: 'صحيح البخاري ومسلم',
    sourceEn: 'Sahih al-Bukhari & Muslim',
    gradingAr: 'متفق عليه',
    gradingEn: 'Agreed Upon (Sahih)',
  },
  {
    id: 'hd-3',
    theme: 'remembrance',
    arabic: 'لَا يَزَالُ لِسَانُكَ رَطْبًا مِنْ ذِكْرِ اللَّهِ',
    meaningEn: 'Keep your tongue constantly moist with the remembrance of Allah.',
    sourceAr: 'سنن الترمذي',
    sourceEn: 'Jami at-Tirmidhi',
    gradingAr: 'صحيح',
    gradingEn: 'Sahih',
  },
  {
    id: 'hd-4',
    theme: 'patience',
    arabic: 'عَجَبًا لِأَمْرِ الْمُؤْمِنِ، إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ، وَلَيْسَ ذَاكَ لِأَحَدٍ إِلَّا لِلْمُؤْمِنِ',
    meaningEn: 'Wondrous is the affair of the believer, for all of his affairs are good; and that is for no one except the believer.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    gradingAr: 'صحيح',
    gradingEn: 'Sahih',
  },
  {
    id: 'hd-5',
    theme: 'gratitude',
    arabic: 'لَا يَشْكُرُ اللَّهَ مَنْ لَا يَشْكُرُ النَّاسَ',
    meaningEn: 'He who does not thank people does not thank Allah.',
    sourceAr: 'سنن أبي داود والترمذي',
    sourceEn: 'Abu Dawud & At-Tirmidhi',
    gradingAr: 'صحيح',
    gradingEn: 'Sahih',
  },
  {
    id: 'hd-6',
    theme: 'mercy',
    arabic: 'الرَّاحِمُونَ يَرْحَمُهُمُ الرَّحْمَٰنُ، ارْحَمُوا مَنْ فِي الْأَرْضِ يَرْحَمْكُمْ مَنْ فِي السَّمَاءِ',
    meaningEn: 'The merciful will be shown mercy by the Most Merciful. Show mercy to those on earth, and the One in the heavens will show mercy to you.',
    sourceAr: 'سنن الترمذي',
    sourceEn: 'Jami at-Tirmidhi',
    gradingAr: 'صحيح',
    gradingEn: 'Sahih',
  },
  {
    id: 'hd-7',
    theme: 'mercy',
    arabic: 'مَنْ لَا يَرْحَمُ لَا يُرْحَمُ',
    meaningEn: 'Whoever does not show mercy will not be shown mercy.',
    sourceAr: 'صحيح البخاري ومسلم',
    sourceEn: 'Sahih al-Bukhari & Muslim',
    gradingAr: 'متفق عليه',
    gradingEn: 'Agreed Upon (Sahih)',
  },
  {
    id: 'hd-8',
    theme: 'forgiveness',
    arabic: 'وَاللَّهِ إِنِّي لَأَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ فِي الْيَوْمِ أَكْثَرَ مِنْ سَبْعِينَ مَرَّةً',
    meaningEn: 'By Allah, I seek forgiveness from Allah and turn to Him in repentance more than seventy times a day.',
    sourceAr: 'صحيح البخاري',
    sourceEn: 'Sahih al-Bukhari',
    gradingAr: 'صحيح',
    gradingEn: 'Sahih',
  },
  {
    id: 'hd-9',
    theme: 'forgiveness',
    arabic: 'التَّائِبُ مِنَ الذَّنْبِ كَمَنْ لَا ذَنْبَ لَهُ',
    meaningEn: 'The one who repents from sin is like one who did not commit the sin.',
    sourceAr: 'سنن ابن ماجه',
    sourceEn: 'Sunan Ibn Majah',
    gradingAr: 'حسن',
    gradingEn: 'Hasan',
  },
  {
    id: 'hd-10',
    theme: 'manners',
    arabic: 'إِنَّمَا بُعِثْتُ لِأُتَمِّمَ صَالِحَ الْأَخْلَاقِ',
    meaningEn: 'I was only sent to perfect noble character.',
    sourceAr: 'مسند أحمد',
    sourceEn: 'Musnad Ahmad',
    gradingAr: 'صحيح',
    gradingEn: 'Sahih',
  },
  {
    id: 'hd-11',
    theme: 'manners',
    arabic: 'اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ',
    meaningEn: 'Be mindful of Allah wherever you are, follow a bad deed with a good one to erase it, and treat people with good character.',
    sourceAr: 'سنن الترمذي',
    sourceEn: 'Jami at-Tirmidhi',
    gradingAr: 'حسن صحيح',
    gradingEn: 'Hasan Sahih',
  },
  {
    id: 'hd-12',
    theme: 'prayer',
    arabic: 'أَقْرَبُ مَا يَكُونُ الْعَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ، فَأَكْثِرُوا الدُّعَاءَ',
    meaningEn: 'The closest a servant is to his Lord is while in prostration, so increase your supplication.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    gradingAr: 'صحيح',
    gradingEn: 'Sahih',
  },
  {
    id: 'hd-13',
    theme: 'supplication',
    arabic: 'الدُّعَاءُ هُوَ الْعِبَادَةُ',
    meaningEn: 'Supplication is worship.',
    sourceAr: 'سنن أبي داود والترمذي',
    sourceEn: 'Abu Dawud & At-Tirmidhi',
    gradingAr: 'صحيح',
    gradingEn: 'Sahih',
  },
  {
    id: 'hd-14',
    theme: 'salawat',
    arabic: 'مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا',
    meaningEn: 'Whoever sends one blessing upon me, Allah will send ten blessings upon him.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    gradingAr: 'صحيح',
    gradingEn: 'Sahih',
  },
];

let cachedLibrary: IslamicLibraryItem[] | null = null;
let cachedIslandPool: IslamicLibraryItem[] | null = null;

/** Unified offline catalog reusing ADHKAR_CATALOG & DUAS_CATALOG without duplicating records. */
export function getIslamicLibraryItems(): IslamicLibraryItem[] {
  if (cachedLibrary) return cachedLibrary;

  const verses: IslamicLibraryItem[] = QURAN_VERSES_COLLECTION.map((v) => ({
    id: v.id,
    category: 'verse',
    categoryLabelAr: ISLAMIC_CATEGORY_LABELS_AR.verse,
    arabic: v.arabic,
    meaningEn: v.meaningEn,
    referenceAr: v.referenceAr,
    referenceEn: v.referenceEn,
  }));

  const quranicDuas: IslamicLibraryItem[] = DUAS_CATALOG.filter(
    (d) => d.sourceType === 'quranic'
  ).map((d) => ({
    id: `lib-${d.id}`,
    category: 'quranic_dua',
    categoryLabelAr: ISLAMIC_CATEGORY_LABELS_AR.quranic_dua,
    arabic: d.arabic,
    meaningEn: d.translationEn,
    referenceAr: d.referenceAr,
    referenceEn: d.referenceEn,
  }));

  const propheticDuas: IslamicLibraryItem[] = DUAS_CATALOG.filter(
    (d) => d.sourceType === 'prophetic'
  ).map((d) => ({
    id: `lib-${d.id}`,
    category: 'prophetic_dua',
    categoryLabelAr: ISLAMIC_CATEGORY_LABELS_AR.prophetic_dua,
    arabic: d.arabic,
    meaningEn: d.translationEn,
    referenceAr: d.referenceAr,
    referenceEn: d.referenceEn,
  }));

  const adhkar: IslamicLibraryItem[] = ADHKAR_CATALOG.map((a) => ({
    id: `lib-${a.id}`,
    category: 'dhikr',
    categoryLabelAr: ISLAMIC_CATEGORY_LABELS_AR.dhikr,
    arabic: a.arabic,
    meaningEn: a.meaningEn,
    referenceAr: a.sourceAr,
    referenceEn: a.sourceEn,
  }));

  const hadiths: IslamicLibraryItem[] = AUTHENTIC_HADITH_COLLECTION.map((h) => ({
    id: h.id,
    category: 'hadith',
    categoryLabelAr: ISLAMIC_CATEGORY_LABELS_AR.hadith,
    arabic: h.arabic,
    meaningEn: h.meaningEn,
    referenceAr: h.sourceAr,
    referenceEn: h.sourceEn,
    gradingAr: h.gradingAr,
    gradingEn: h.gradingEn,
  }));

  cachedLibrary = [...verses, ...quranicDuas, ...adhkar, ...hadiths, ...propheticDuas];
  return cachedLibrary;
}

/**
 * Interleaved Arabic-only pool tailored for comfortable reading in the compact Dynamic Island.
 * Excludes very long entries so every displayed text renders completely without clipping or overflow.
 */
export function getIslandRotatingPool(): IslamicLibraryItem[] {
  if (cachedIslandPool) return cachedIslandPool;

  const all = getIslamicLibraryItems().filter((item) => item.arabic.length <= 135);
  const buckets: IslamicLibraryItem[][] = [
    all.filter((i) => i.category === 'verse'),
    all.filter((i) => i.category === 'quranic_dua'),
    all.filter((i) => i.category === 'dhikr'),
    all.filter((i) => i.category === 'hadith'),
    all.filter((i) => i.category === 'prophetic_dua'),
  ];

  const maxLen = Math.max(...buckets.map((b) => b.length));
  const interleaved: IslamicLibraryItem[] = [];
  for (let i = 0; i < maxLen; i++) {
    for (const bucket of buckets) {
      if (bucket[i]) interleaved.push(bucket[i]);
    }
  }

  cachedIslandPool = interleaved;
  return cachedIslandPool;
}

/** Guarantees the next rotating index never equals the current index when length > 1. */
export function pickNextNonRepeatingIndex(
  currentIndex: number,
  length: number,
  randomValue = Math.random()
): number {
  if (length <= 1) return 0;
  const clamped = Math.max(0, Math.min(length - 1, currentIndex));
  const step = 1 + Math.floor(Math.max(0, Math.min(0.999999, randomValue)) * (length - 1));
  return (clamped + step) % length;
}

export const ISLAND_ROTATION_INTERVAL_MS = 20_000; // 20 seconds (within requested 15–25s range)
