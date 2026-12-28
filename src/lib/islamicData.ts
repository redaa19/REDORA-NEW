export interface AdhkarEntry {
  id: string;
  period: 'morning' | 'evening';
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  targetCount: number;
}

export interface DuaEntry {
  id: string;
  category: 'Focus & Knowledge' | 'Gratitude' | 'Protection' | 'Guidance' | 'Peace';
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  reference: string;
}

export interface QuranAyah {
  numberInSurah: number;
  arabic: string;
  translation: string;
}

export interface QuranSurah {
  number: number;
  nameArabic: string;
  nameEnglish: string;
  meaning: string;
  ayahCount: number;
  revelationType: 'Meccan' | 'Medinan';
  ayahs: QuranAyah[];
}

export const ADHKAR_LIST: AdhkarEntry[] = [
  {
    id: 'm1',
    period: 'morning',
    title: 'SubhanAllahi wa bihamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'SubhanAllahi wa bihamdihi',
    translation: 'Glory be to Allah and praise be to Him.',
    targetCount: 100,
  },
  {
    id: 'm2',
    period: 'morning',
    title: 'Entering the Morning in Praise',
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    transliteration: 'Asbahna wa asbahal-mulku lillah, walhamdu lillah, la ilaha illAllahu wahdahu la sharika lah.',
    translation: 'We have entered the morning and the dominion belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone, without partner.',
    targetCount: 1,
  },
  {
    id: 'm3',
    period: 'morning',
    title: 'Contentment in Faith',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',
    transliteration: 'Raditu billahi Rabba, wa bil-Islami dina, wa bi-Muhammadin nabiyya.',
    translation: 'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad as my Prophet.',
    targetCount: 3,
  },
  {
    id: 'm4',
    period: 'morning',
    title: 'Beneficial Knowledge & Provision',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    transliteration: 'Allahumma inni as’aluka ‘ilman nafi‘an, wa rizqan tayyiban, wa ‘amalan mutaqabbalan.',
    translation: 'O Allah, I ask You for beneficial knowledge, pure provision, and accepted deeds.',
    targetCount: 1,
  },
  {
    id: 'e1',
    period: 'evening',
    title: 'Entering the Evening in Praise',
    arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    transliteration: 'Amsayna wa amsal-mulku lillah, walhamdu lillah, la ilaha illAllahu wahdahu la sharika lah.',
    translation: 'We have entered the evening and the dominion belongs to Allah, and all praise is for Allah.',
    targetCount: 1,
  },
  {
    id: 'e2',
    period: 'evening',
    title: 'Seeking Forgiveness',
    arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullaha wa atubu ilayh.',
    translation: 'I seek the forgiveness of Allah and turn to Him in repentance.',
    targetCount: 33,
  },
  {
    id: 'e3',
    period: 'evening',
    title: 'Sufficiency in Allah',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    transliteration: 'HasbiyAllahu la ilaha illa Huwa, ‘alayhi tawakkaltu wa Huwa Rabbul-‘Arshil-‘Azim.',
    translation: 'Allah is sufficient for me; there is no deity except Him. On Him I rely, and He is the Lord of the Mighty Throne.',
    targetCount: 7,
  },
  {
    id: 'e4',
    period: 'evening',
    title: 'Blessings Upon the Prophet',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    transliteration: 'Allahumma salli wa sallim ‘ala nabiyyina Muhammad.',
    translation: 'O Allah, send peace and blessings upon our Prophet Muhammad.',
    targetCount: 10,
  },
];

export const DUAS_LIST: DuaEntry[] = [
  {
    id: 'd1',
    category: 'Focus & Knowledge',
    title: 'Increase in Knowledge',
    arabic: 'رَّبِّ زِدْنِي عِلْمًا',
    transliteration: 'Rabbi zidni ‘ilma.',
    translation: 'My Lord, increase me in knowledge.',
    reference: 'Surah Taha 20:114',
  },
  {
    id: 'd2',
    category: 'Guidance',
    title: 'Ease in Affairs',
    arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',
    transliteration: 'Rabbishrah li sadri wa yassir li amri.',
    translation: 'My Lord, expand for me my chest and ease for me my task.',
    reference: 'Surah Taha 20:25–26',
  },
  {
    id: 'd3',
    category: 'Gratitude',
    title: 'Steadfastness in Gratitude',
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    transliteration: 'Allahumma a‘inni ‘ala dhikrika, wa shukrika, wa husni ‘ibadatik.',
    translation: 'O Allah, help me to remember You, to give thanks to You, and to worship You in the best manner.',
    reference: 'Sunan Abi Dawud',
  },
  {
    id: 'd4',
    category: 'Peace',
    title: 'Goodness in Both Worlds',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ‘adhaban-nar.',
    translation: 'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    reference: 'Surah Al-Baqarah 2:201',
  },
  {
    id: 'd5',
    category: 'Protection',
    title: 'Protection from Worry & Laziness',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ',
    transliteration: 'Allahumma inni a‘udhu bika minal-hammi wal-hazan, wal-‘ajzi wal-kasal.',
    translation: 'O Allah, I seek refuge in You from worry and grief, and from incapacity and laziness.',
    reference: 'Sahih al-Bukhari',
  },
];

export const QURAN_SURAHS: QuranSurah[] = [
  {
    number: 1,
    nameArabic: 'الفاتحة',
    nameEnglish: 'Al-Fatihah',
    meaning: 'The Opening',
    ayahCount: 7,
    revelationType: 'Meccan',
    ayahs: [
      { numberInSurah: 1, arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', translation: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.' },
      { numberInSurah: 2, arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', translation: 'All praise is due to Allah, Lord of the worlds.' },
      { numberInSurah: 3, arabic: 'الرَّحْمَٰنِ الرَّحِيمِ', translation: 'The Entirely Merciful, the Especially Merciful.' },
      { numberInSurah: 4, arabic: 'مَالِكِ يَوْمِ الدِّينِ', translation: 'Sovereign of the Day of Recompense.' },
      { numberInSurah: 5, arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', translation: 'It is You we worship and You we ask for help.' },
      { numberInSurah: 6, arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', translation: 'Guide us to the straight path.' },
      { numberInSurah: 7, arabic: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', translation: 'The path of those upon whom You have bestowed favor, not of those who have evoked anger or of those who are astray.' },
    ],
  },
  {
    number: 94,
    nameArabic: 'الشرح',
    nameEnglish: 'Ash-Sharh',
    meaning: 'The Relief',
    ayahCount: 8,
    revelationType: 'Meccan',
    ayahs: [
      { numberInSurah: 1, arabic: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ', translation: 'Did We not expand for you your breast?' },
      { numberInSurah: 2, arabic: 'وَوَضَعْنَا عَنكَ وِزْرَكَ', translation: 'And We removed from you your burden,' },
      { numberInSurah: 3, arabic: 'الَّذِي أَنقَضَ ظَهْرَكَ', translation: 'Which had weighed upon your back,' },
      { numberInSurah: 4, arabic: 'وَرَفَعْنَا لَكَ ذِكْرَكَ', translation: 'And raised high for you your repute?' },
      { numberInSurah: 5, arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا', translation: 'For indeed, with hardship will be ease.' },
      { numberInSurah: 6, arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا', translation: 'Indeed, with hardship will be ease.' },
      { numberInSurah: 7, arabic: 'فَإِذَا فَرَغْتَ فَانصَبْ', translation: 'So when you have finished your duties, stand up for devotion.' },
      { numberInSurah: 8, arabic: 'وَإِلَىٰ رَبِّكَ فَارْغَب', translation: 'And to your Lord direct your longing.' },
    ],
  },
  {
    number: 103,
    nameArabic: 'العصر',
    nameEnglish: 'Al-Asr',
    meaning: 'The Declining Day',
    ayahCount: 3,
    revelationType: 'Meccan',
    ayahs: [
      { numberInSurah: 1, arabic: 'وَالْعَصْرِ', translation: 'By time,' },
      { numberInSurah: 2, arabic: 'إِنَّ الْإِنسَانَ لَفِي خُسْرٍ', translation: 'Indeed, mankind is in loss,' },
      { numberInSurah: 3, arabic: 'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ', translation: 'Except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.' },
    ],
  },
  {
    number: 112,
    nameArabic: 'الإخلاص',
    nameEnglish: 'Al-Ikhlas',
    meaning: 'The Sincerity',
    ayahCount: 4,
    revelationType: 'Meccan',
    ayahs: [
      { numberInSurah: 1, arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ', translation: 'Say, He is Allah, the One.' },
      { numberInSurah: 2, arabic: 'اللَّهُ الصَّمَدُ', translation: 'Allah, the Eternal Refuge.' },
      { numberInSurah: 3, arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', translation: 'He neither begets nor is born,' },
      { numberInSurah: 4, arabic: 'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', translation: 'Nor is there to Him any equivalent.' },
    ],
  },
  {
    number: 113,
    nameArabic: 'الفلق',
    nameEnglish: 'Al-Falaq',
    meaning: 'The Daybreak',
    ayahCount: 5,
    revelationType: 'Meccan',
    ayahs: [
      { numberInSurah: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', translation: 'Say, I seek refuge in the Lord of daybreak,' },
      { numberInSurah: 2, arabic: 'مِن شَرِّ مَا خَلَقَ', translation: 'From the evil of that which He created,' },
      { numberInSurah: 3, arabic: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', translation: 'And from the evil of darkness when it settles,' },
      { numberInSurah: 4, arabic: 'وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', translation: 'And from the evil of the blowers in knots,' },
      { numberInSurah: 5, arabic: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', translation: 'And from the evil of an envier when he envies.' },
    ],
  },
  {
    number: 114,
    nameArabic: 'الناس',
    nameEnglish: 'An-Nas',
    meaning: 'Mankind',
    ayahCount: 6,
    revelationType: 'Meccan',
    ayahs: [
      { numberInSurah: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', translation: 'Say, I seek refuge in the Lord of mankind,' },
      { numberInSurah: 2, arabic: 'مَلِكِ النَّاسِ', translation: 'The Sovereign of mankind,' },
      { numberInSurah: 3, arabic: 'إِلَٰهِ النَّاسِ', translation: 'The God of mankind,' },
      { numberInSurah: 4, arabic: 'مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', translation: 'From the evil of the retreating whisperer,' },
      { numberInSurah: 5, arabic: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', translation: 'Who whispers into the breasts of mankind,' },
      { numberInSurah: 6, arabic: 'مِنَ الْجِنَّةِ وَالنَّاسِ', translation: 'From among the jinn and mankind.' },
    ],
  },
];

export const SMART_DHIKR_POOL = [
  'SubhanAllah — Glory be to Allah',
  'Alhamdulillah — All praise is due to Allah',
  'Allahu Akbar — Allah is the Greatest',
  'La ilaha illAllah — There is no deity worthy of worship except Allah',
  'Astaghfirullah — I seek forgiveness from Allah',
  'La hawla wa la quwwata illa billah — There is no power nor strength except through Allah',
];
