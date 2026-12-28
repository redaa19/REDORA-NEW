import React, { useState, useMemo } from 'react';
import { format, subDays, subMonths, eachDayOfInterval } from 'date-fns';
import { ar as arDateLocale, enUS as enDateLocale } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { WorkspaceState } from '../types/redora';
import { TiltCard3D } from '../components/Spatial3D';

type Horizon = 'daily' | 'weekly' | 'monthly' | 'yearly';

interface AnalyticsViewProps {
  state: WorkspaceState;
  theme: 'dark' | 'light';
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ state, theme }) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'ar' ? arDateLocale : enDateLocale;
  const [horizon, setHorizon] = useState<Horizon>('weekly');

  const dailyData = useMemo(() => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const habits = state.habitLogs.filter((l) => l.log_date === todayStr && l.completed).length;
    const prayers = state.prayerLogs.filter(
      (p) => p.log_date === todayStr && (p.status === 'prayed' || p.status === 'late')
    ).length;
    const tasks = state.tasks.filter((tk) => tk.completed && (!tk.due_date || tk.due_date === todayStr)).length;
    const focus = state.checkins.find((c) => c.checkin_date === todayStr)?.focus_minutes ?? 0;
    return [
      { label: t('analytics.habitsSeries'), value: habits, target: state.habits.length || 1 },
      { label: t('analytics.prayersSeries'), value: prayers, target: 5 },
      { label: t('checkin.tasks'), value: tasks, target: state.tasks.length || 1 },
      { label: t('analytics.focusX10'), value: Math.round(focus / 10), target: 6 },
    ];
  }, [state, t]);

  const trendData = useMemo(() => {
    const today = new Date();
    if (horizon === 'weekly' || horizon === 'monthly') {
      const numDays = horizon === 'weekly' ? 7 : 30;
      const interval = eachDayOfInterval({ start: subDays(today, numDays - 1), end: today });
      return interval.map((d) => {
        const ds = format(d, 'yyyy-MM-dd');
        const habits = state.habitLogs.filter((l) => l.log_date === ds && l.completed).length;
        const prayers = state.prayerLogs.filter(
          (p) => p.log_date === ds && (p.status === 'prayed' || p.status === 'late')
        ).length;
        return {
          label: horizon === 'weekly' ? format(d, 'EEE', { locale: dateLocale }) : format(d, 'd'),
          habits,
          prayers,
        };
      });
    }

    return Array.from({ length: 12 }, (_, idx) => {
      const monthDate = subMonths(today, 11 - idx);
      const prefix = format(monthDate, 'yyyy-MM');
      const habits = state.habitLogs.filter((l) => l.log_date.startsWith(prefix) && l.completed).length;
      const prayers = state.prayerLogs.filter(
        (p) => p.log_date.startsWith(prefix) && (p.status === 'prayed' || p.status === 'late')
      ).length;
      return {
        label: format(monthDate, 'MMM', { locale: dateLocale }),
        habits,
        prayers,
      };
    });
  }, [state, horizon, dateLocale]);

  const totalPrayersLogged = state.prayerLogs.filter(
    (p) => p.status === 'prayed' || p.status === 'late'
  ).length;
  const prayerRate = state.prayerLogs.length
    ? Math.round((totalPrayersLogged / state.prayerLogs.length) * 100)
    : 0;
  const totalHabitsLogged = state.habitLogs.filter((l) => l.completed).length;
  const totalFocusMins = state.checkins.reduce((acc, c) => acc + c.focus_minutes, 0);
  const completedTasks = state.tasks.filter((tk) => tk.completed).length;

  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,20,0.08)';
  const tickColor = theme === 'dark' ? '#9eb0a9' : '#4b5c55';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#0f1815' : '#ffffff',
    borderColor: theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)',
    borderRadius: '14px',
    fontSize: '12px',
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-5">
      <TiltCard3D maxTilt={1.5} className="glass-panel rounded-[28px] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-start">
            <h1 className="font-display text-2xl font-semibold tracking-tight">{t('analytics.title')}</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('analytics.subtitle')}</p>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-black/[0.045] p-1 dark:bg-white/[0.06]">
            {(['daily', 'weekly', 'monthly', 'yearly'] as Horizon[]).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizon(h)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  horizon === h
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t(`horizons.${h}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-black/[0.07] pt-5 sm:grid-cols-4 dark:border-white/[0.09] text-start">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('analytics.prayerConsistency')}</div>
            <div className="mt-1 font-mono-nums text-2xl font-semibold text-emerald-700 dark:text-emerald-400">
              {prayerRate}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('analytics.habitLogs')}</div>
            <div className="mt-1 font-mono-nums text-2xl font-semibold">{totalHabitsLogged}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('analytics.tasksCompleted')}</div>
            <div className="mt-1 font-mono-nums text-2xl font-semibold">
              {completedTasks} / {state.tasks.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('analytics.totalFocusTime')}</div>
            <div className="mt-1 font-mono-nums text-2xl font-semibold text-[#9a732f] dark:text-[#d4af63]">
              {totalFocusMins} {t('common.min')}
            </div>
          </div>
        </div>
      </TiltCard3D>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <TiltCard3D maxTilt={1.5} className="glass-panel rounded-[26px] p-5">
          <h2 className="mb-4 font-display text-base font-semibold">
            {horizon === 'daily' ? t('analytics.todayBalance') : t('analytics.trendTitle')}
          </h2>
          <div className="h-[280px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              {horizon === 'daily' ? (
                <BarChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" name={t('analytics.completedSeries')} fill="#10b981" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="target" name={t('analytics.targetSeries')} fill="#d4af63" opacity={0.45} radius={[8, 8, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d4af63" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#d4af63" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="prayers" name={t('analytics.prayersSeries')} stroke="#10b981" strokeWidth={2} fill="url(#emeraldGrad)" />
                  <Area type="monotone" dataKey="habits" name={t('analytics.habitsSeries')} stroke="#d4af63" strokeWidth={2} fill="url(#goldGrad)" />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </TiltCard3D>

        <TiltCard3D maxTilt={1.5} className="glass-panel rounded-[26px] p-5">
          <h2 className="mb-4 font-display text-base font-semibold">{t('analytics.recentDaily')}</h2>
          <div className="max-h-[280px] overflow-y-auto redora-scroll">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-black/[0.08] text-slate-500 dark:border-white/[0.1] dark:text-slate-400">
                  <th className="pb-2 text-start">{t('analytics.colDate')}</th>
                  <th className="pb-2 text-end">{t('analytics.colPrayers')}</th>
                  <th className="pb-2 text-end">{t('analytics.colHabits')}</th>
                  <th className="pb-2 text-end">{t('analytics.colWater')}</th>
                  <th className="pb-2 text-end">{t('analytics.colFocus')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] font-mono-nums dark:divide-white/[0.06]">
                {Array.from({ length: 10 }, (_, i) => format(subDays(new Date(), i), 'yyyy-MM-dd')).map((ds) => {
                  const pr = state.prayerLogs.filter(
                    (p) => p.log_date === ds && (p.status === 'prayed' || p.status === 'late')
                  ).length;
                  const hb = state.habitLogs.filter((l) => l.log_date === ds && l.completed).length;
                  const chk = state.checkins.find((c) => c.checkin_date === ds);
                  return (
                    <tr key={ds}>
                      <td className="py-2.5 text-slate-800 dark:text-slate-200">{ds}</td>
                      <td className="py-2.5 text-end text-emerald-700 dark:text-emerald-400">{pr}/5</td>
                      <td className="py-2.5 text-end">{hb}</td>
                      <td className="py-2.5 text-end text-slate-600 dark:text-slate-400">
                        {chk ? `${chk.water_ml} ${t('common.ml')}` : '—'}
                      </td>
                      <td className="py-2.5 text-end text-[#9a732f] dark:text-[#d4af63]">
                        {chk ? `${chk.focus_minutes} ${t('common.min')}` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TiltCard3D>
      </div>
    </div>
  );
};
