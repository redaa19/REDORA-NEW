import React, { useMemo, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, Copy, Check, Search } from 'lucide-react';
import {
  getIslamicLibraryItems,
  ISLAMIC_CATEGORY_LABELS_AR,
  type IslamicLibraryCategory,
} from '../lib/islamicLibrary';
import { formatNum, normalizeArabic, type Locale, type NumeralSystem } from '../lib/i18n';
import { TiltCard3D } from './Spatial3D';

const FAVS_STORAGE_KEY = 'redora_islamic_lib_favs_v1';

interface IslamicLibraryTabProps {
  locale: Locale;
  numerals: NumeralSystem;
}

type CategoryFilter = 'all' | IslamicLibraryCategory;

function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const IslamicLibraryTab: React.FC<IslamicLibraryTabProps> = ({ locale, numerals }) => {
  const { t } = useTranslation();
  const isAr = locale === 'ar';

  const allItems = useMemo(() => getIslamicLibraryItems(), []);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(loadFavorites);

  useEffect(() => {
    try {
      localStorage.setItem(FAVS_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage quota errors gracefully
    }
  }, [favoriteIds]);

  const countsByCategory = useMemo(() => {
    const map: Record<CategoryFilter, number> = {
      all: allItems.length,
      verse: 0,
      quranic_dua: 0,
      dhikr: 0,
      hadith: 0,
      prophetic_dua: 0,
    };
    for (const item of allItems) map[item.category] += 1;
    return map;
  }, [allItems]);

  const visible = useMemo(() => {
    const q = normalizeArabic(query);
    return allItems.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (favoritesOnly && !favoriteIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        normalizeArabic(item.arabic).includes(q) ||
        item.meaningEn.toLowerCase().includes(q) ||
        normalizeArabic(item.referenceAr).includes(q) ||
        item.referenceEn.toLowerCase().includes(q) ||
        normalizeArabic(item.categoryLabelAr).includes(q)
      );
    });
  }, [allItems, category, favoritesOnly, query, favoriteIds]);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const categories: CategoryFilter[] = [
    'all',
    'verse',
    'quranic_dua',
    'dhikr',
    'hadith',
    'prophetic_dua',
  ];

  const getCategoryLabel = (cat: CategoryFilter) => {
    if (cat === 'all') return t('islamic.library.all');
    return isAr ? ISLAMIC_CATEGORY_LABELS_AR[cat] : t(`islamic.library.categories.${cat}`);
  };

  return (
    <section className="space-y-4">
      <div className="glass-panel space-y-4 rounded-[26px] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {t('islamic.library.title')}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {t('islamic.library.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              favoritesOnly
                ? 'bg-rose-600 text-white'
                : 'bg-black/[0.06] text-slate-700 hover:bg-black/[0.1] dark:bg-white/[0.08] dark:text-slate-200'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
            <span>
              {t('islamic.library.favoritesOnly')} ({formatNum(favoriteIds.length, numerals)})
            </span>
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('islamic.library.searchPlaceholder')}
            className="w-full rounded-xl border border-black/10 bg-white/75 py-2.5 pe-4 ps-10 text-sm text-slate-900 dark:border-white/10 dark:bg-black/25 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                category === cat
                  ? 'bg-emerald-700 text-white'
                  : 'bg-black/[0.05] text-slate-700 hover:bg-black/[0.1] dark:bg-white/[0.07] dark:text-slate-200'
              }`}
            >
              {getCategoryLabel(cat)}{' '}
              <span className="font-mono-nums opacity-75">
                ({formatNum(countsByCategory[cat], numerals)})
              </span>
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="glass-panel rounded-[26px] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          {favoritesOnly ? t('islamic.library.emptyFavorites') : t('islamic.library.emptySearch')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visible.map((item) => {
            const isFav = favoriteIds.includes(item.id);
            const copyPayload = isAr
              ? `${item.arabic}\n(${item.referenceAr}${item.gradingAr ? ` — ${item.gradingAr}` : ''})`
              : `${item.arabic}\n${item.meaningEn}\n(${item.referenceEn}${item.gradingEn ? ` — ${item.gradingEn}` : ''})`;

            return (
              <TiltCard3D
                key={item.id}
                maxTilt={2.0}
                className="glass-panel flex flex-col justify-between rounded-[26px] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg bg-emerald-600/12 px-2 py-0.5 font-semibold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
                        {isAr ? item.categoryLabelAr : t(`islamic.library.categories.${item.category}`)}
                      </span>
                      {(isAr ? item.gradingAr : item.gradingEn) && (
                        <span className="rounded-lg bg-[#b48a3e]/15 px-2 py-0.5 font-medium text-[#8f6724] dark:text-[#e8cf95]">
                          {isAr ? item.gradingAr : item.gradingEn}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        aria-label={t('islamic.library.copyAria')}
                        onClick={() => void handleCopy(item.id, copyPayload)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-black/5 hover:text-emerald-600 dark:hover:bg-white/10"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label={t('islamic.library.favoriteAria')}
                        onClick={() => toggleFavorite(item.id)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-black/5 hover:text-rose-500 dark:hover:bg-white/10"
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic mt-4 text-right text-2xl font-semibold leading-[2.15] text-slate-900 dark:text-white"
                  >
                    {item.arabic}
                  </p>

                  {!isAr && (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.meaningEn}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/[0.06] pt-3 text-xs text-[#9a732f] dark:border-white/[0.08] dark:text-[#d4af63]">
                  <span className="font-medium">
                    {isAr ? item.referenceAr : item.referenceEn}
                  </span>
                  {copiedId === item.id && (
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">
                      {t('islamic.library.copied')}
                    </span>
                  )}
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      )}
    </section>
  );
};
