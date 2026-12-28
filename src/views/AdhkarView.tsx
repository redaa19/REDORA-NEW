import React, { useState } from 'react';
import { Heart, RotateCcw, Plus, Trash2, Copy, Check } from 'lucide-react';
import {
  ADHKAR_CATEGORIES,
  ADHKAR_CATALOG,
  type AdhkarCategoryId,
} from '../lib/adhkarDuasCatalog';
import { formatNum, type Locale, type NumeralSystem, type Translations } from '../lib/i18n';
import { TiltCard3D } from '../components/Spatial3D';

interface CustomDhikr {
  id: string;
  arabic: string;
  target: number;
}

interface AdhkarViewProps {
  locale: Locale;
  numerals: NumeralSystem;
  t: Translations['adhkar'];
  counts: Record<string, number>;
  favoriteIds: string[];
  customDhikr: CustomDhikr[];
  onIncrement: (id: string, target: number) => void;
  onResetCount: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onAddCustom: (arabic: string, target: number) => void;
  onDeleteCustom: (id: string) => void;
}

export const AdhkarView: React.FC<AdhkarViewProps> = ({
  locale,
  numerals,
  t,
  counts,
  favoriteIds,
  customDhikr,
  onIncrement,
  onResetCount,
  onToggleFavorite,
  onAddCustom,
  onDeleteCustom,
}) => {
  const [category, setCategory] = useState<AdhkarCategoryId | 'tasbeeh' | 'custom'>('morning');
  const [tasbeehPhrase, setTasbeehPhrase] = useState('سُبْحَانَ اللَّهِ');
  const [tasbeehCount, setTasbeehCount] = useState(0);
  const [tasbeehGoal, setTasbeehGoal] = useState(33);

  const [newArabic, setNewArabic] = useState('');
  const [newTarget, setNewTarget] = useState(33);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const num = (v: number | string) => formatNum(v, numerals);

  const items =
    category === 'tasbeeh' || category === 'custom'
      ? []
      : ADHKAR_CATALOG.filter((a) => a.category === category);

  const totalDoneToday = Object.values(counts).reduce((sum, n) => sum + n, 0) + tasbeehCount;

  const handleTapTasbeeh = () => {
    setTasbeehCount((c) => c + 1);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-5">
      <section className="glass-panel rounded-[28px] p-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">{t.title}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.subtitle}</p>
        </div>
        <div className="text-start sm:text-end">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.dailyProgress}</div>
          <div className="font-mono-nums text-3xl font-semibold text-emerald-700 dark:text-emerald-400">
            {num(totalDoneToday)}
          </div>
        </div>
      </section>

      {/* 14 categories + Tasbeeh + Custom */}
      <div className="flex flex-wrap gap-1.5">
        {ADHKAR_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat.id
                ? 'accent-btn'
                : 'glass-panel text-slate-700 dark:text-slate-200'
            }`}
          >
            {locale === 'ar' ? cat.labelAr : cat.labelEn}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setCategory('tasbeeh')}
          className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            category === 'tasbeeh' ? 'accent-btn' : 'glass-panel text-[#9a732f] dark:text-[#d4af63]'
          }`}
        >
          {t.tasbeehTab}
        </button>
        <button
          type="button"
          onClick={() => setCategory('custom')}
          className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            category === 'custom' ? 'accent-btn' : 'glass-panel text-slate-700 dark:text-slate-200'
          }`}
        >
          {t.customTab}
        </button>
      </div>

      {category === 'tasbeeh' ? (
        <section className="glass-panel mx-auto max-w-lg rounded-[32px] p-8 text-center space-y-5">
          <div className="flex flex-wrap justify-center gap-1.5">
            {['سُبْحَانَ اللَّهِ', 'الْحَمْدُ لِلَّهِ', 'اللَّهُ أَكْبَرُ', 'أَسْتَغْفِرُ اللَّهَ', 'لَا إِلَهَ إِلَّا اللَّهُ'].map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => {
                  setTasbeehPhrase(phrase);
                  setTasbeehCount(0);
                }}
                className={`rounded-xl px-3 py-1 text-xs font-arabic ${
                  tasbeehPhrase === phrase ? 'accent-btn' : 'bg-black/[0.06] dark:bg-white/[0.08]'
                }`}
              >
                {phrase}
              </button>
            ))}
          </div>

          <div className="font-arabic text-3xl text-emerald-700 dark:text-emerald-300">
            {tasbeehPhrase}
          </div>

          <button
            type="button"
            onClick={handleTapTasbeeh}
            className="mx-auto flex h-48 w-48 flex-col items-center justify-center rounded-full border-2 border-[#b48a3e]/50 bg-emerald-600/12 transition-transform active:scale-95 hover:bg-emerald-600/18"
          >
            <span className="font-mono-nums text-5xl font-semibold text-slate-900 dark:text-white">
              {num(tasbeehCount)}
            </span>
            <span className="mt-2 text-xs text-slate-500">
              {t.targetLabel}: {num(tasbeehGoal)}
            </span>
          </button>

          <div className="flex items-center justify-center gap-3">
            {[33, 99, 100].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setTasbeehGoal(g)}
                className={`rounded-xl px-3 py-1.5 font-mono-nums text-xs ${
                  tasbeehGoal === g ? 'accent-btn' : 'bg-black/[0.06] dark:bg-white/[0.08]'
                }`}
              >
                {num(g)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTasbeehCount(0)}
              className="flex items-center gap-1 rounded-xl bg-black/[0.06] px-3 py-1.5 text-xs dark:bg-white/[0.08]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.resetCounter}
            </button>
          </div>
        </section>
      ) : category === 'custom' ? (
        <section className="glass-panel rounded-[28px] p-6 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newArabic.trim()) return;
              onAddCustom(newArabic.trim(), Math.max(1, newTarget));
              setNewArabic('');
            }}
            className="flex flex-wrap gap-3"
          >
            <input
              type="text"
              dir="rtl"
              value={newArabic}
              onChange={(e) => setNewArabic(e.target.value)}
              placeholder={locale === 'ar' ? 'أكتب الذكر الخاص بك...' : 'Enter custom Dhikr phrase...'}
              className="min-w-[220px] flex-1 rounded-xl border border-black/10 bg-white/70 px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-black/25"
            />
            <input
              type="number"
              min={1}
              max={1000}
              value={newTarget}
              onChange={(e) => setNewTarget(Number(e.target.value) || 33)}
              className="w-24 rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 font-mono-nums text-sm dark:border-white/10 dark:bg-black/25"
            />
            <button type="submit" className="accent-btn flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium">
              <Plus className="h-4 w-4" />
              {t.addCustom}
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {customDhikr.map((item) => {
              const count = counts[item.id] ?? 0;
              return (
                <div key={item.id} className="rounded-2xl bg-black/[0.04] p-5 dark:bg-white/[0.05]">
                  <p dir="rtl" className="font-arabic text-right text-2xl">{item.arabic}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-mono-nums text-xs text-slate-500">
                      {num(count)} / {num(item.target)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => onDeleteCustom(item.id)} className="text-slate-400 hover:text-rose-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onIncrement(item.id, item.target)}
                        className="accent-btn rounded-xl px-4 py-1.5 text-xs font-medium"
                      >
                        +1
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => {
            const count = counts[item.id] ?? 0;
            const done = count >= item.target;
            const isFav = favoriteIds.includes(item.id);
            return (
              <TiltCard3D key={item.id} maxTilt={2.2} className="glass-panel flex flex-col justify-between rounded-[26px] p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#9a732f] dark:text-[#d4af63]">
                    <span>{locale === 'ar' ? item.sourceAr : item.sourceEn}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        aria-label={locale === 'ar' ? 'نسخ الذكر' : 'Copy Dhikr'}
                        onClick={() =>
                          void handleCopy(
                            item.id,
                            `${item.arabic}\n(${locale === 'ar' ? item.sourceAr : item.sourceEn})`
                          )
                        }
                        className="text-slate-400 hover:text-emerald-600"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label={locale === 'ar' ? 'إضافة إلى المفضلة' : 'Favorite'}
                        onClick={() => onToggleFavorite(item.id)}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                      </button>
                    </div>
                  </div>
                  <p dir="rtl" lang="ar" className="font-arabic mt-3 text-right text-2xl leading-[2.2] text-slate-900 dark:text-white">
                    {item.arabic}
                  </p>
                  {locale !== 'ar' && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.meaningEn}
                    </p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
                  <span className="font-mono-nums text-xs text-slate-500">
                    {num(count)} / {num(item.target)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onResetCount(item.id)}
                      aria-label={t.resetCounter}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onIncrement(item.id, item.target)}
                      className={`rounded-xl px-4 py-1.5 text-xs font-medium text-white ${
                        done ? 'bg-[#b48a3e]' : 'accent-btn'
                      }`}
                    >
                      {done ? t.completedLabel : '+1'}
                    </button>
                  </div>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      )}
    </div>
  );
};
