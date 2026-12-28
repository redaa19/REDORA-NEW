import React, { useState } from 'react';
import { format, subDays } from 'date-fns';
import { ar as arDateLocale, enUS as enDateLocale } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Check, Flame } from 'lucide-react';
import type { Habit, HabitLog } from '../types/redora';
import { TiltCard3D } from '../components/Spatial3D';

interface HabitsViewProps {
  habits: Habit[];
  habitLogs: HabitLog[];
  onAddHabit: (name: string, category: string, targetPerWeek: number) => void;
  onDeleteHabit: (id: string) => void;
  onToggleHabitDate: (habitId: string, dateStr: string) => void;
}

export const HabitsView: React.FC<HabitsViewProps> = ({
  habits,
  habitLogs,
  onAddHabit,
  onDeleteHabit,
  onToggleHabitDate,
}) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'ar' ? arDateLocale : enDateLocale;
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Spiritual');
  const [target, setTarget] = useState(7);

  const days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), 6 - i));
  const last30 = Array.from({ length: 30 }, (_, i) => format(subDays(new Date(), i), 'yyyy-MM-dd'));

  const isDone = (habitId: string, dateStr: string) =>
    habitLogs.some((l) => l.habit_id === habitId && l.log_date === dateStr && l.completed);

  const calcStreak = (habitId: string) => {
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const d = format(subDays(new Date(), i), 'yyyy-MM-dd');
      if (isDone(habitId, d)) streak++;
      else if (i > 0) break;
    }
    return streak;
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddHabit(name.trim(), category, target);
    setName('');
  };

  return (
    <div className="mx-auto max-w-[1140px] space-y-5">
      <TiltCard3D maxTilt={1.6} className="glass-panel rounded-[28px] p-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight">{t('habits.title')}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('habits.subtitle')}</p>

        <form onSubmit={handleAdd} className="mt-5 flex flex-wrap gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('habits.namePlaceholder')}
            className="min-w-[200px] flex-1 rounded-xl border border-black/10 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-black/25 dark:text-white"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/35"
          >
            {['Spiritual', 'Wellness', 'Focus', 'Learning', 'Personal'].map((c) => (
              <option key={c} value={c}>{t(`categories.${c}`, { defaultValue: c })}</option>
            ))}
          </select>
          <select
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            className="rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/35"
          >
            {[7, 6, 5, 4, 3].map((n) => (
              <option key={n} value={n}>{n} {t('habits.perWeek')}</option>
            ))}
          </select>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600"
          >
            <Plus className="h-4 w-4" />
            {t('habits.addHabit')}
          </button>
        </form>
      </TiltCard3D>

      <TiltCard3D maxTilt={1.4} className="glass-panel overflow-x-auto rounded-[28px] p-5 redora-scroll">
        <table className="w-full min-w-[680px] text-start text-sm">
          <thead>
            <tr className="border-b border-black/[0.08] text-xs font-medium text-slate-500 dark:border-white/[0.1] dark:text-slate-400">
              <th className="pb-3 pe-4 text-start">{t('habits.colHabit')}</th>
              {days.map((d) => (
                <th key={d.toISOString()} className="pb-3 text-center font-mono-nums">
                  <div>{format(d, 'EEE', { locale: dateLocale })}</div>
                  <div className="text-[11px] font-normal">{format(d, 'd')}</div>
                </th>
              ))}
              <th className="pb-3 text-end">{t('habits.colStreak')}</th>
              <th className="pb-3 text-end">{t('habits.col30Day')}</th>
              <th className="pb-3 ps-3 text-end" />
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
            {habits.map((h) => {
              const streak = calcStreak(h.id);
              const done30 = last30.filter((d) => isDone(h.id, d)).length;
              const rate30 = Math.round((done30 / 30) * 100);
              return (
                <tr key={h.id}>
                  <td className="py-3.5 pe-4 text-start">
                    <div className="font-medium text-slate-900 dark:text-white">{h.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t(`categories.${h.category}`, { defaultValue: h.category })} · {h.target_per_week} {t('habits.perWeek')}
                    </div>
                  </td>
                  {days.map((d) => {
                    const ds = format(d, 'yyyy-MM-dd');
                    const checked = isDone(h.id, ds);
                    return (
                      <td key={ds} className="py-3.5 text-center">
                        <button
                          type="button"
                          aria-label={`${h.name} ${ds}`}
                          onClick={() => onToggleHabitDate(h.id, ds)}
                          className={`mx-auto flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                            checked
                              ? 'bg-emerald-600 text-white'
                              : 'bg-black/[0.05] text-transparent hover:bg-black/[0.1] dark:bg-white/[0.07] dark:hover:bg-white/[0.14]'
                          }`}
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      </td>
                    );
                  })}
                  <td className="py-3.5 text-end font-mono-nums font-semibold text-[#9a732f] dark:text-[#d4af63]">
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5" />
                      {streak}
                    </span>
                  </td>
                  <td className="py-3.5 text-end font-mono-nums text-slate-700 dark:text-slate-300">
                    {rate30}%
                  </td>
                  <td className="py-3.5 ps-3 text-end">
                    <button
                      type="button"
                      aria-label={t('habits.deleteHabit')}
                      onClick={() => onDeleteHabit(h.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TiltCard3D>
    </div>
  );
};
