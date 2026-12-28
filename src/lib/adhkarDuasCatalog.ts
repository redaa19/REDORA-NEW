// Authentic Adhkar (14 categories) & Duas (12 categories) with clear source references.

export type AdhkarCategoryId =
  | 'morning'
  | 'evening'
  | 'after_prayer'
  | 'sleep'
  | 'waking'
  | 'house'
  | 'mosque'
  | 'daily'
  | 'general'
  | 'istighfar'
  | 'tasbeeh'
  | 'salawat'
  | 'travel'
  | 'protection';

export interface AdhkarCategoryMeta {
  id: AdhkarCategoryId;
  labelAr: string;
  labelEn: string;
}

export const ADHKAR_CATEGORIES: AdhkarCategoryMeta[] = [
  { id: 'morning', labelAr: 'أذكار الصباح', labelEn: 'Morning' },
  { id: 'evening', labelAr: 'أذكار المساء', labelEn: 'Evening' },
  { id: 'after_prayer', labelAr: 'بعد الصلاة', labelEn: 'After Prayer' },
  { id: 'sleep', labelAr: 'قبل النوم', labelEn: 'Before Sleep' },
  { id: 'waking', labelAr: 'عند الاستيقاظ', labelEn: 'Upon Waking' },
  { id: 'house', labelAr: 'دخول وخروج المنزل', labelEn: 'House' },
  { id: 'mosque', labelAr: 'دخول وخروج المسجد', labelEn: 'Mosque' },
  { id: 'daily', labelAr: 'الأذكار اليومية', labelEn: 'Daily' },
  { id: 'general', labelAr: 'ذكر عام', labelEn: 'General' },
  { id: 'istighfar', labelAr: 'الاستغفار', labelEn: 'Istighfar' },
  { id: 'tasbeeh', labelAr: 'التسبيح', labelEn: 'Tasbeeh' },
  { id: 'salawat', labelAr: 'الصلاة على النبي ﷺ', labelEn: 'Salawat' },
  { id: 'travel', labelAr: 'أذكار السفر', labelEn: 'Travel' },
  { id: 'protection', labelAr: 'الحفظ والتحصين', labelEn: 'Protection' },
];

export interface AdhkarEntryRich {
  id: string;
  category: AdhkarCategoryId;
  arabic: string;
  meaningEn: string;
  sourceAr: string;
  sourceEn: string;
  target: number;
}

export const ADHKAR_CATALOG: AdhkarEntryRich[] = [
  {
    id: 'm1',
    category: 'morning',
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    meaningEn: 'We have entered the morning and the dominion belongs to Allah; all praise is due to Allah.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 1,
  },
  {
    id: 'm2',
    category: 'morning',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    meaningEn: 'Glory be to Allah and praise be to Him.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 100,
  },
  {
    id: 'm3',
    category: 'morning',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',
    meaningEn: 'I am pleased with Allah as Lord, Islam as religion, and Muhammad as Prophet.',
    sourceAr: 'أبو داود والترمذي',
    sourceEn: 'Abu Dawud & At-Tirmidhi',
    target: 3,
  },
  {
    id: 'e1',
    category: 'evening',
    arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    meaningEn: 'We have entered the evening and the dominion belongs to Allah; all praise is due to Allah.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 1,
  },
  {
    id: 'e2',
    category: 'evening',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    meaningEn: 'Allah is sufficient for me; upon Him I rely, Lord of the Mighty Throne.',
    sourceAr: 'سورة التوبة ١٢٩ (حصن المسلم)',
    sourceEn: 'Surah At-Tawbah 9:129 (Hisn al-Muslim)',
    target: 7,
  },
  {
    id: 'ap1',
    category: 'after_prayer',
    arabic: 'أَسْتَغْفِرُ اللَّهَ (ثلاثاً) اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    meaningEn: 'I seek Allah’s forgiveness (3×). O Allah, You are Peace and from You comes peace.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 1,
  },
  {
    id: 'ap2',
    category: 'after_prayer',
    arabic: 'سُبْحَانَ اللَّهِ',
    meaningEn: 'Glory be to Allah.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 33,
  },
  {
    id: 'ap3',
    category: 'after_prayer',
    arabic: 'الْحَمْدُ لِلَّهِ',
    meaningEn: 'All praise is due to Allah.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 33,
  },
  {
    id: 'ap4',
    category: 'after_prayer',
    arabic: 'اللَّهُ أَكْبَرُ',
    meaningEn: 'Allah is the Greatest.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 33,
  },
  {
    id: 'sl1',
    category: 'sleep',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    meaningEn: 'In Your name, O Allah, I die and I live.',
    sourceAr: 'صحيح البخاري',
    sourceEn: 'Sahih al-Bukhari',
    target: 1,
  },
  {
    id: 'wk1',
    category: 'waking',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    meaningEn: 'All praise is for Allah who gave us life after causing us to sleep, and unto Him is the resurrection.',
    sourceAr: 'صحيح البخاري',
    sourceEn: 'Sahih al-Bukhari',
    target: 1,
  },
  {
    id: 'hs1',
    category: 'house',
    arabic: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    meaningEn: 'In the name of Allah, I place my trust in Allah; there is no power nor strength except through Allah.',
    sourceAr: 'أبو داود والترمذي',
    sourceEn: 'Abu Dawud & At-Tirmidhi',
    target: 1,
  },
  {
    id: 'ms1',
    category: 'mosque',
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    meaningEn: 'O Allah, open for me the gates of Your mercy.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 1,
  },
  {
    id: 'dy1',
    category: 'daily',
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    meaningEn: 'None has the right to be worshipped except Allah alone; to Him belongs dominion and praise.',
    sourceAr: 'صحيح البخاري ومسلم',
    sourceEn: 'Sahih al-Bukhari & Muslim',
    target: 10,
  },
  {
    id: 'gn1',
    category: 'general',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    meaningEn: 'Glory be to Allah and praise be to Him; Glory be to Allah the Supreme.',
    sourceAr: 'صحيح البخاري',
    sourceEn: 'Sahih al-Bukhari',
    target: 33,
  },
  {
    id: 'is1',
    category: 'istighfar',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ',
    meaningEn: 'I seek forgiveness from Allah the Almighty and repent to Him.',
    sourceAr: 'صحيح البخاري ومسلم',
    sourceEn: 'Sahih al-Bukhari & Muslim',
    target: 100,
  },
  {
    id: 'ts1',
    category: 'tasbeeh',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    meaningEn: 'There is no power nor strength except through Allah.',
    sourceAr: 'صحيح البخاري ومسلم',
    sourceEn: 'Sahih al-Bukhari & Muslim',
    target: 33,
  },
  {
    id: 'sw1',
    category: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    meaningEn: 'O Allah, send peace and blessings upon our Prophet Muhammad.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 10,
  },
  {
    id: 'tr1',
    category: 'travel',
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ',
    meaningEn: 'Glory to Him who has subjected this to us, and indeed to our Lord we will return.',
    sourceAr: 'سورة الزخرف ١٣–١٤ / صحيح مسلم',
    sourceEn: 'Surah Az-Zukhruf 43:13–14 / Muslim',
    target: 1,
  },
  {
    id: 'pr1',
    category: 'protection',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    meaningEn: 'In the name of Allah with whose name nothing on earth or in heaven can harm.',
    sourceAr: 'أبو داود والترمذي',
    sourceEn: 'Abu Dawud & At-Tirmidhi',
    target: 3,
  },
  // Additive verified Sunnah Adhkar expansion (preserving all original entries above)
  {
    id: 'm4',
    category: 'morning',
    arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    meaningEn: 'O Allah, by You we enter the morning and by You we enter the evening; by You we live and die, and to You is the resurrection.',
    sourceAr: 'سنن الترمذي (صحيح)',
    sourceEn: 'Jami at-Tirmidhi (Sahih)',
    target: 1,
  },
  {
    id: 'm5',
    category: 'morning',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    meaningEn: 'O Allah, I ask You for beneficial knowledge, pure provision, and accepted deeds.',
    sourceAr: 'سنن ابن ماجه (صحيح)',
    sourceEn: 'Sunan Ibn Majah (Sahih)',
    target: 1,
  },
  {
    id: 'm6',
    category: 'morning',
    arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
    meaningEn: 'O Ever-Living, O Sustainer, in Your mercy I seek relief; rectify all my affairs and do not leave me to myself even for the blink of an eye.',
    sourceAr: 'سنن النسائي الكبرى (حسن)',
    sourceEn: 'As-Sunan al-Kubra by an-Nasa’i (Hasan)',
    target: 1,
  },
  {
    id: 'e3',
    category: 'evening',
    arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
    meaningEn: 'O Allah, by You we enter the evening and by You we enter the morning; by You we live and die, and to You is the return.',
    sourceAr: 'سنن الترمذي (صحيح)',
    sourceEn: 'Jami at-Tirmidhi (Sahih)',
    target: 1,
  },
  {
    id: 'e4',
    category: 'evening',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    meaningEn: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 3,
  },
  {
    id: 'ap5',
    category: 'after_prayer',
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    meaningEn: 'O Allah, help me to remember You, give thanks to You, and worship You in the best manner.',
    sourceAr: 'سنن أبي داود (صحيح)',
    sourceEn: 'Sunan Abi Dawud (Sahih)',
    target: 1,
  },
  {
    id: 'ap6',
    category: 'after_prayer',
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    meaningEn: 'None has the right to be worshipped except Allah alone; to Him belongs dominion and praise, and He has power over all things.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 1,
  },
  {
    id: 'sl2',
    category: 'sleep',
    arabic: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
    meaningEn: 'O Allah, protect me from Your punishment on the Day You resurrect Your servants.',
    sourceAr: 'سنن أبي داود (صحيح)',
    sourceEn: 'Sunan Abi Dawud (Sahih)',
    target: 3,
  },
  {
    id: 'sl3',
    category: 'sleep',
    arabic: 'اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ',
    meaningEn: 'O Allah, I submit myself to You, entrust my affair to You, and lean my back upon You for refuge.',
    sourceAr: 'صحيح البخاري ومسلم (متفق عليه)',
    sourceEn: 'Sahih al-Bukhari & Muslim (Agreed Upon)',
    target: 1,
  },
  {
    id: 'wk2',
    category: 'waking',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي عَافَانِي فِي جَسَدِي، وَرَدَّ عَلَيَّ رُوحِي، وَأَذِنَ لِي بِذِكْرِهِ',
    meaningEn: 'All praise is for Allah who granted well-being to my body, returned my soul to me, and permitted me to remember Him.',
    sourceAr: 'سنن الترمذي (حسن)',
    sourceEn: 'Jami at-Tirmidhi (Hasan)',
    target: 1,
  },
  {
    id: 'is2',
    category: 'istighfar',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    meaningEn: 'Sayyid al-Istighfar: O Allah, You are my Lord, none has the right to be worshipped but You; forgive me, for none forgives sins except You.',
    sourceAr: 'صحيح البخاري (سيد الاستغفار)',
    sourceEn: 'Sahih al-Bukhari (Sayyid al-Istighfar)',
    target: 1,
  },
  {
    id: 'is3',
    category: 'istighfar',
    arabic: 'رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ',
    meaningEn: 'My Lord, forgive me and accept my repentance; indeed, You are the Accepting of Repentance, the Merciful.',
    sourceAr: 'سنن أبي داود والترمذي (صحيح)',
    sourceEn: 'Abu Dawud & At-Tirmidhi (Sahih)',
    target: 100,
  },
  {
    id: 'ts2',
    category: 'tasbeeh',
    arabic: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ',
    meaningEn: 'Glory be to Allah, all praise is due to Allah, there is no deity except Allah, and Allah is the Greatest.',
    sourceAr: 'صحيح مسلم',
    sourceEn: 'Sahih Muslim',
    target: 33,
  },
  {
    id: 'sw2',
    category: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    meaningEn: 'O Allah, send blessings upon Muhammad and the family of Muhammad as You blessed Ibrahim and the family of Ibrahim.',
    sourceAr: 'صحيح البخاري ومسلم (متفق عليه)',
    sourceEn: 'Sahih al-Bukhari & Muslim (Agreed Upon)',
    target: 1,
  },
  {
    id: 'dy2',
    category: 'daily',
    arabic: 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    meaningEn: 'Glory be to Allah, all praise is for Allah, none is worthy of worship but Allah, Allah is the Greatest, and there is no power nor strength except through Allah.',
    sourceAr: 'مسند أحمد (صحيح)',
    sourceEn: 'Musnad Ahmad (Sahih)',
    target: 10,
  },
  {
    id: 'pr2',
    category: 'protection',
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    meaningEn: 'Sufficient for us is Allah, and He is the best Disposer of affairs.',
    sourceAr: 'سورة آل عمران ٣:١٧٣ / صحيح البخاري',
    sourceEn: 'Surah Ali Imran 3:173 / Sahih al-Bukhari',
    target: 7,
  },
];

export type DuaCategoryId =
  | 'morning_evening'
  | 'forgiveness'
  | 'anxiety'
  | 'provision'
  | 'parents'
  | 'protection'
  | 'travel'
  | 'illness'
  | 'prayer'
  | 'quranic'
  | 'prophetic'
  | 'daily';

export type DuaSourceType = 'quranic' | 'prophetic' | 'general';

export const DUA_CATEGORIES: Array<{ id: DuaCategoryId; labelAr: string; labelEn: string }> = [
  { id: 'morning_evening', labelAr: 'الصباح والمساء', labelEn: 'Morning & Evening' },
  { id: 'forgiveness', labelAr: 'المغفرة', labelEn: 'Forgiveness' },
  { id: 'anxiety', labelAr: 'الهم والكرب', labelEn: 'Anxiety & Distress' },
  { id: 'provision', labelAr: 'الرزق والبركة', labelEn: 'Provision' },
  { id: 'parents', labelAr: 'الوالدان', labelEn: 'Parents' },
  { id: 'protection', labelAr: 'الحماية والتحصين', labelEn: 'Protection' },
  { id: 'travel', labelAr: 'السفر', labelEn: 'Travel' },
  { id: 'illness', labelAr: 'الشفاء والمرض', labelEn: 'Illness' },
  { id: 'prayer', labelAr: 'الصلاة', labelEn: 'Prayer' },
  { id: 'quranic', labelAr: 'أدعية قرآنية', labelEn: 'Quranic Duas' },
  { id: 'prophetic', labelAr: 'أدعية نبوية', labelEn: 'Prophetic Duas' },
  { id: 'daily', labelAr: 'الحياة اليومية', labelEn: 'Daily Life' },
];

export interface DuaEntryRich {
  id: string;
  category: DuaCategoryId;
  sourceType: DuaSourceType;
  arabic: string;
  translationEn: string;
  referenceAr: string;
  referenceEn: string;
}

export const DUAS_CATALOG: DuaEntryRich[] = [
  {
    id: 'dq1',
    category: 'quranic',
    sourceType: 'quranic',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    translationEn: 'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    referenceAr: 'سورة البقرة ٢:٢٠١',
    referenceEn: 'Surah Al-Baqarah 2:201',
  },
  {
    id: 'dq2',
    category: 'parents',
    sourceType: 'quranic',
    arabic: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    translationEn: 'My Lord, have mercy upon them as they brought me up when I was small.',
    referenceAr: 'سورة الإسراء ١٧:٢٤',
    referenceEn: 'Surah Al-Isra 17:24',
  },
  {
    id: 'dq3',
    category: 'forgiveness',
    sourceType: 'quranic',
    arabic: 'رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ',
    translationEn: 'Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will be among the losers.',
    referenceAr: 'سورة الأعراف ٧:٢٣',
    referenceEn: 'Surah Al-Araf 7:23',
  },
  {
    id: 'dq4',
    category: 'anxiety',
    sourceType: 'quranic',
    arabic: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    translationEn: 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
    referenceAr: 'سورة الأنبياء ٢١:٨٧',
    referenceEn: 'Surah Al-Anbiya 21:87',
  },
  {
    id: 'dp1',
    category: 'provision',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    translationEn: 'O Allah, I ask You for beneficial knowledge, pure provision, and accepted deeds.',
    referenceAr: 'سنن ابن ماجه',
    referenceEn: 'Sunan Ibn Majah',
  },
  {
    id: 'dp2',
    category: 'prayer',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    translationEn: 'O Allah, help me to remember You, give thanks to You, and worship You well.',
    referenceAr: 'سنن أبي داود',
    referenceEn: 'Sunan Abi Dawud',
  },
  {
    id: 'dp3',
    category: 'protection',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ',
    translationEn: 'O Allah, I seek refuge in You from worry and grief, incapacity and laziness, cowardice and miserliness.',
    referenceAr: 'صحيح البخاري',
    referenceEn: 'Sahih al-Bukhari',
  },
  {
    id: 'dp4',
    category: 'illness',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَاسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ',
    translationEn: 'O Allah, Lord of mankind, remove the affliction and heal, for You are the Healer.',
    referenceAr: 'صحيح البخاري',
    referenceEn: 'Sahih al-Bukhari',
  },
  {
    id: 'dp5',
    category: 'morning_evening',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي',
    translationEn: 'O Allah, grant well-being to my body, my hearing, and my sight.',
    referenceAr: 'سنن أبي داود',
    referenceEn: 'Sunan Abi Dawud',
  },
  {
    id: 'dp6',
    category: 'travel',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى',
    translationEn: 'O Allah, we ask You in this journey for righteousness, piety, and deeds pleasing to You.',
    referenceAr: 'صحيح مسلم',
    referenceEn: 'Sahih Muslim',
  },
  {
    id: 'dp7',
    category: 'daily',
    sourceType: 'prophetic',
    arabic: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ',
    translationEn: 'O Turner of hearts, keep my heart firm upon Your religion.',
    referenceAr: 'سنن الترمذي',
    referenceEn: 'Jami at-Tirmidhi',
  },
  {
    id: 'dp8',
    category: 'prophetic',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    translationEn: 'O Allah, You are Pardoning and love to pardon, so pardon me.',
    referenceAr: 'سنن الترمذي',
    referenceEn: 'Jami at-Tirmidhi',
  },
  // Additive verified Quranic & Prophetic Duas expansion (preserving all original entries above)
  {
    id: 'dq5',
    category: 'quranic',
    sourceType: 'quranic',
    arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',
    translationEn: 'My Lord, expand for me my chest and ease for me my task.',
    referenceAr: 'سورة طه ٢٠:٢٥–٢٦',
    referenceEn: 'Surah Taha 20:25–26',
  },
  {
    id: 'dq6',
    category: 'quranic',
    sourceType: 'quranic',
    arabic: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً إِنَّكَ أَنتَ الْوَهَّابُ',
    translationEn: 'Our Lord, let not our hearts deviate after You have guided us, and grant us from Yourself mercy. Indeed, You are the Bestower.',
    referenceAr: 'سورة آل عمران ٣:٨',
    referenceEn: 'Surah Ali Imran 3:8',
  },
  {
    id: 'dq7',
    category: 'quranic',
    sourceType: 'quranic',
    arabic: 'رَّبِّ زِدْنِي عِلْمًا',
    translationEn: 'My Lord, increase me in knowledge.',
    referenceAr: 'سورة طه ٢٠:١١٤',
    referenceEn: 'Surah Taha 20:114',
  },
  {
    id: 'dq8',
    category: 'forgiveness',
    sourceType: 'quranic',
    arabic: 'رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِي أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ',
    translationEn: 'Our Lord, forgive us our sins and the excess in our affairs, plant firmly our feet, and grant us victory over the disbelieving people.',
    referenceAr: 'سورة آل عمران ٣:١٤٧',
    referenceEn: 'Surah Ali Imran 3:147',
  },
  {
    id: 'dq9',
    category: 'quranic',
    sourceType: 'quranic',
    arabic: 'رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنتَ السَّمِيعُ الْعَلِيمُ',
    translationEn: 'Our Lord, accept from us; indeed, You are the All-Hearing, the All-Knowing.',
    referenceAr: 'سورة البقرة ٢:١٢٧',
    referenceEn: 'Surah Al-Baqarah 2:127',
  },
  {
    id: 'dq10',
    category: 'parents',
    sourceType: 'quranic',
    arabic: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    translationEn: 'Our Lord, grant us from among our spouses and offspring comfort to our eyes, and make us an example for the righteous.',
    referenceAr: 'سورة الفرقان ٢٥:٧٤',
    referenceEn: 'Surah Al-Furqan 25:74',
  },
  {
    id: 'dq11',
    category: 'prayer',
    sourceType: 'quranic',
    arabic: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    translationEn: 'My Lord, make me an establisher of prayer, and from my descendants. Our Lord, and accept my supplication.',
    referenceAr: 'سورة إبراهيم ١٤:٤٠',
    referenceEn: 'Surah Ibrahim 14:40',
  },
  {
    id: 'dq12',
    category: 'forgiveness',
    sourceType: 'quranic',
    arabic: 'رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا',
    translationEn: 'Our Lord, do not impose blame upon us if we have forgotten or erred.',
    referenceAr: 'سورة البقرة ٢:٢٨٦',
    referenceEn: 'Surah Al-Baqarah 2:286',
  },
  {
    id: 'dq13',
    category: 'provision',
    sourceType: 'quranic',
    arabic: 'رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ',
    translationEn: 'My Lord, indeed I am, for whatever good You would send down to me, in need.',
    referenceAr: 'سورة القصص ٢٨:٢٤',
    referenceEn: 'Surah Al-Qasas 28:24',
  },
  {
    id: 'dq14',
    category: 'quranic',
    sourceType: 'quranic',
    arabic: 'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
    translationEn: 'Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.',
    referenceAr: 'سورة الكهف ١٨:١٠',
    referenceEn: 'Surah Al-Kahf 18:10',
  },
  {
    id: 'dp9',
    category: 'forgiveness',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ: دِقَّهُ وَجِلَّهُ، وَأَوَّلَهُ وَآخِرَهُ، وَعَلَانِيَتَهُ وَسِرَّهُ',
    translationEn: 'O Allah, forgive all my sins, small and great, the first and the last, the open and the secret.',
    referenceAr: 'صحيح مسلم (صحيح)',
    referenceEn: 'Sahih Muslim (Sahih)',
  },
  {
    id: 'dp10',
    category: 'prophetic',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',
    translationEn: 'O Allah, I ask You for guidance, piety, chastity, and contentment.',
    referenceAr: 'صحيح مسلم (صحيح)',
    referenceEn: 'Sahih Muslim (Sahih)',
  },
  {
    id: 'dp11',
    category: 'provision',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ',
    translationEn: 'O Allah, suffice me with Your lawful provision against the unlawful, and enrich me by Your bounty from all besides You.',
    referenceAr: 'سنن الترمذي (حسن)',
    referenceEn: 'Jami at-Tirmidhi (Hasan)',
  },
  {
    id: 'dp12',
    category: 'anxiety',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
    translationEn: 'O Allah, there is no ease except in that which You have made easy, and You make the difficulty easy when You will.',
    referenceAr: 'صحيح ابن حبان (صحيح)',
    referenceEn: 'Sahih Ibn Hibban (Sahih)',
  },
  {
    id: 'dp13',
    category: 'protection',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ',
    translationEn: 'O Allah, I ask You for pardon and well-being in this world and in the Hereafter.',
    referenceAr: 'سنن أبي داود وابن ماجه (صحيح)',
    referenceEn: 'Abu Dawud & Ibn Majah (Sahih)',
  },
  {
    id: 'dp14',
    category: 'anxiety',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ رَحْمَتَكَ أَرْجُو، فَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لَا إِلَهَ إِلَّا أَنْتَ',
    translationEn: 'O Allah, it is Your mercy that I hope for, so do not leave me to myself for even a blink of an eye; rectify all my affairs. There is no deity but You.',
    referenceAr: 'سنن أبي داود (حسن)',
    referenceEn: 'Sunan Abi Dawud (Hasan)',
  },
  {
    id: 'dp15',
    category: 'prophetic',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي، وَعَلِّمْنِي مَا يَنْفَعُنِي، وَزِدْنِي عِلْمًا',
    translationEn: 'O Allah, benefit me with what You have taught me, teach me what will benefit me, and increase me in knowledge.',
    referenceAr: 'سنن الترمذي (صحيح)',
    referenceEn: 'Jami at-Tirmidhi (Sahih)',
  },
  {
    id: 'dp16',
    category: 'daily',
    sourceType: 'prophetic',
    arabic: 'اللَّهُمَّ أَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي',
    translationEn: 'O Allah, set right my religion which is the safeguard of my affairs, my world in which I live, and my Hereafter to which I return.',
    referenceAr: 'صحيح مسلم (صحيح)',
    referenceEn: 'Sahih Muslim (Sahih)',
  },
];
