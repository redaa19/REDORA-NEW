export type ThemeId =
  | 'obsidian'
  | 'liquid-glass'
  | 'pure-black'
  | 'emerald'
  | 'royal-gold'
  | 'midnight-blue'
  | 'sakura'
  | 'pixel-green'
  | 'classic-windows'
  | 'islamic-heritage';

export interface ThemeMeta {
  id: ThemeId;
  nameEn: string;
  nameAr: string;
  primary: string;
  secondary: string;
  bgPreview: string;
  recommendedMode: 'dark' | 'light';
}

export const REDORA_THEMES: ThemeMeta[] = [
  { id: 'obsidian', nameEn: 'REDORA Obsidian', nameAr: 'أوبسيديان ريدورا', primary: '#10b981', secondary: '#d4af63', bgPreview: '#090e0c', recommendedMode: 'dark' },
  { id: 'liquid-glass', nameEn: 'Liquid Glass', nameAr: 'الزجاج السائل', primary: '#0ea5e9', secondary: '#d4af63', bgPreview: '#152228', recommendedMode: 'dark' },
  { id: 'pure-black', nameEn: 'Pure Black', nameAr: 'أسود نقي', primary: '#10b981', secondary: '#e2c074', bgPreview: '#000000', recommendedMode: 'dark' },
  { id: 'emerald', nameEn: 'Emerald', nameAr: 'الزمرد', primary: '#059669', secondary: '#d4af63', bgPreview: '#042017', recommendedMode: 'dark' },
  { id: 'royal-gold', nameEn: 'Royal Gold', nameAr: 'الذهب الملكي', primary: '#c59b4b', secondary: '#10b981', bgPreview: '#1a140a', recommendedMode: 'dark' },
  { id: 'midnight-blue', nameEn: 'Midnight Blue', nameAr: 'أزرق منتصف الليل', primary: '#3b82f6', secondary: '#d4af63', bgPreview: '#081226', recommendedMode: 'dark' },
  { id: 'sakura', nameEn: 'Sakura', nameAr: 'ساكورا', primary: '#f472b6', secondary: '#d4af63', bgPreview: '#26121d', recommendedMode: 'dark' },
  { id: 'pixel-green', nameEn: 'Pixel Green', nameAr: 'أخضر بكسل', primary: '#22c55e', secondary: '#eab308', bgPreview: '#08190d', recommendedMode: 'dark' },
  { id: 'classic-windows', nameEn: 'Classic Windows', nameAr: 'ويندوز الكلاسيكي', primary: '#0067c0', secondary: '#b48a3e', bgPreview: '#1e2128', recommendedMode: 'dark' },
  { id: 'islamic-heritage', nameEn: 'Islamic Heritage', nameAr: 'التراث الإسلامي', primary: '#14b8a6', secondary: '#e2be71', bgPreview: '#0f1c18', recommendedMode: 'dark' },
];

export type IslandPosition = 'top-center' | 'top-left' | 'top-right' | 'bottom-center';
export type ArabicFontChoice = 'IBM Plex Sans Arabic' | 'Cairo' | 'Tajawal' | 'Noto Sans Arabic';
