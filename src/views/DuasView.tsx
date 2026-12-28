import React, { useState, useMemo } from 'react';
import { Heart, Copy, Check, Search } from 'lucide-react';
import { DUA_CATEGORIES, DUAS_CATALOG, type DuaCategoryId } from '../lib/adhkarDuasCatalog';
import { normalizeArabic, type Locale, type Translations } from '../lib/i18n';
import { TiltCard3D } from '../components/Spatial3D';

interface DuasViewProps {
  locale: Locale;
  t: Translations['duas'];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
}

export const DuasView: React.FC<DuasViewProps> = ({
  locale,
  t,
  favoriteIds,
  onToggleFavorite,
}) => {
  const [category, setCategory] = useState<'all' | DuaCategoryId>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = normalizeArabic(query);
    return DUAS_CATALOG.filter((d) => {
      if (category !== 'all' && d.category !== category) return false;
      if (favoritesOnly && !favoriteIds.includes(d.id)) return false;
      if (!q) return true;
      return (
        normalizeArabic(d.arabic).includes(q) ||
        d.translationEn.toLowerCase().includes(q) ||
        d.referenceEn.toLowerCase().includes(q) ||
        normalizeArabic(d.referenceAr).includes(q)
      );
    });
  }, [category, favoritesOnly, query, favoriteIds]);

  const copyDua = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-5">
      <section className="glass-panel rounded-[28px] p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold">{t.title}</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            className={`rounded-xl px-4 py-2 text-xs font-medium whitespace-nowrap ${
              favoritesOnly ? 'accent-btn' : 'bg-black/[0.06] dark:bg-white/[0.08]'
            }`}
          >
            {t.favoritesOnly}
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-xl border border-black/10 bg-white/70 py-2.5 pe-4 ps-10 text-sm dark:border-white/10 dark:bg-black/25"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium ${category === 'all' ? 'accent-btn' : 'bg-black/[0.05] dark:bg-white/[0.07]'}`}
          >
            {locale === 'ar' ? 'الكل' : 'All'}
          </button>
          {DUA_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                category === c.id ? 'accent-btn' : 'bg-black/[0.05] dark:bg-white/[0.07]'
              }`}
            >
              {locale === 'ar' ? c.labelAr : c.labelEn}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visible.map((dua) => {
          const isFav = favoriteIds.includes(dua.id);
          const sourceLabel =
            dua.sourceType === 'quranic'
              ? t.quranicBadge
              : dua.sourceType === 'prophetic'
              ? t.propheticBadge
              : t.generalBadge;
          return (
            <TiltCard3D key={dua.id} maxTilt={2.2} className="glass-panel flex flex-col justify-between rounded-[26px] p-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#9a732f] dark:text-[#d4af63]">
                  <span>
                    {sourceLabel} · {locale === 'ar' ? dua.referenceAr : dua.referenceEn}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label={locale === 'ar' ? 'نسخ الدعاء' : 'Copy Dua'}
                      onClick={() =>
                        void copyDua(
                          dua.id,
                          locale === 'ar'
                            ? `${dua.arabic}\n(${dua.referenceAr})`
                            : `${dua.arabic}\n${dua.translationEn}\n(${dua.referenceEn})`
                        )
                      }
                      className="text-slate-400 hover:text-emerald-600"
                    >
                      {copiedId === dua.id ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      aria-label={locale === 'ar' ? 'إضافة الدعاء للمفضلة' : 'Favorite Dua'}
                      onClick={() => onToggleFavorite(dua.id)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Heart className={`h-4 w-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                  </div>
                </div>
                <p dir="rtl" lang="ar" className="font-arabic mt-4 text-right text-2xl leading-[2.25] text-slate-900 dark:text-white">
                  {dua.arabic}
                </p>
                {locale !== 'ar' && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {dua.translationEn}
                  </p>
                )}
              </div>
            </TiltCard3D>
          );
        })}
      </div>
    </div>
  );
};
