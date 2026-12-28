import React, { useState } from 'react';
import { format } from 'date-fns';
import { ar as arDateLocale, enUS as enDateLocale } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import { Check, Droplets, Plus, Trash2, Award } from 'lucide-react';
import type { DailyCheckin, PrayerName, PrayerStatus, WorkspaceState } from '../types/redora';
import { PRAYER_ORDER } from '../lib/prayerTimes';
import { TiltCard3D } from '../components/Spatial3D';

interface CheckinViewProps {
  state: WorkspaceState;
  today: string;
  prayerStatuses: Record<PrayerName, PrayerStatus>;
  onMarkPrayer: (name: PrayerName, status: PrayerStatus) => void;
  onToggleTask: (id: string) => void;
  onToggleHabitToday: (habitId: string) => void;
  onUpdateCheckin: (patch: Partial<DailyCheckin>) => void;
}

const MOODS: Array<DailyCheckin['mood']> = ['grateful', 'calm', 'focused', 'steady', 'tired'];

export const CheckinView: React.FC<CheckinViewProps> = ({
  state,
  today,
  prayerStatuses,
  onMarkPrayer,
  onToggleTask,
  onToggleHabitToday,
  onUpdateCheckin,
}) => {
  const { t, i18n } = useTranslation();
  const [newAchievement, setNewAchievement] = useState('');
  const checkin = state.checkins.find((c) => c.checkin_date === today) ?? {
    id: `chk-${today}`,
    user_id: state.profile.id,
    checkin_date: today,
    mood: 'steady' as const,
    daily_note: '',
    water_ml: 0,
    focus_minutes: 0,
    achievements: [],
    updated_at: new Date().toISOString(),
  };

  const completedTasks = state.tasks.filter((tk) => tk.completed);
  const pendingTasks = state.tasks.filter((tk) => !tk.completed);
  const habitsDoneCount = state.habits.filter((h) =>
    state.habitLogs.some((l) => l.habit_id === h.id && l.log_date === today && l.completed)
  ).length;
  const prayedCount = PRAYER_ORDER.filter((p) => prayerStatuses[p] === 'prayed' || prayerStatuses[p] === 'late').length;

  const taskPct = state.tasks.length ? Math.round((completedTasks.length / state.tasks.length) * 100) : 0;
  const habitPct = state.habits.length ? Math.round((habitsDoneCount / state.habits.length) * 100) : 0;
  const prayerPct = Math.round((prayedCount / 5) * 100);
  const overallSummaryPct = Math.round((taskPct + habitPct + prayerPct) / 3);

  const formattedDate = format(new Date(), 'EEEE, d MMMM yyyy', {
    locale: i18n.language === 'ar' ? arDateLocale : enDateLocale,
  });

  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newAchievement.trim();
    if (!trimmed) return;
    onUpdateCheckin({ achievements: [...checkin.achievements, trimmed] });
    setNewAchievement('');
  };

  return (
    <div className="mx-auto max-w-[1160px] space-y-5">
      <TiltCard3D maxTilt={1.5} className="glass-panel rounded-[28px] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-start">
            <div className="text-xs text-slate-500 dark:text-slate-400">{formattedDate}</div>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {t('checkin.title')}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t('checkin.subtitle')}
            </p>
          </div>
          <div className="text-start sm:text-end">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('checkin.dailyCompletion')}</div>
            <div className="font-mono-nums text-3xl font-semibold text-emerald-700 dark:text-emerald-400">
              {overallSummaryPct}%
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-black/[0.07] pt-5 sm:grid-cols-4 dark:border-white/[0.09] text-start">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('checkin.tasks')}</div>
            <div className="mt-1 font-mono-nums text-xl font-semibold">{completedTasks.length} / {state.tasks.length}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('checkin.habits')}</div>
            <div className="mt-1 font-mono-nums text-xl font-semibold">{habitsDoneCount} / {state.habits.length}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('checkin.prayers')}</div>
            <div className="mt-1 font-mono-nums text-xl font-semibold">{prayedCount} / 5</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('checkin.focusLogged')}</div>
            <div className="mt-1 font-mono-nums text-xl font-semibold">{checkin.focus_minutes} {t('common.min')}</div>
          </div>
        </div>
      </TiltCard3D>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <TiltCard3D maxTilt={1.5} className="glass-panel rounded-[26px] p-5">
            <h2 className="mb-3 font-display text-base font-semibold">
              {t('checkin.pendingTasks')} ({pendingTasks.length})
            </h2>
            {pendingTasks.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">{t('checkin.allTasksDone')}</p>
            ) : (
              <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                {pendingTasks.map((tk) => (
                  <button
                    key={tk.id}
                    type="button"
                    onClick={() => onToggleTask(tk.id)}
                    className="flex w-full items-center gap-3 py-2.5 text-start"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-400/60 dark:border-white/25" />
                    <span className="truncate text-sm text-slate-900 dark:text-white">{tk.title}</span>
                    <span className="ms-auto text-xs text-slate-500">{t(`priorities.${tk.priority}`)}</span>
                  </button>
                ))}
              </div>
            )}

            <h3 className="mb-2 mt-5 border-t border-black/[0.06] pt-4 text-sm font-semibold text-slate-700 dark:border-white/[0.08] dark:text-slate-300">
              {t('checkin.completedTasks')} ({completedTasks.length})
            </h3>
            {completedTasks.length === 0 ? (
              <p className="text-xs text-slate-500">{t('checkin.noTasksDone')}</p>
            ) : (
              <div className="space-y-1.5">
                {completedTasks.map((tk) => (
                  <button
                    key={tk.id}
                    type="button"
                    onClick={() => onToggleTask(tk.id)}
                    className="flex w-full items-center gap-3 py-1.5 text-start text-sm text-slate-500 line-through dark:text-slate-400"
                  >
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-emerald-600 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="truncate">{tk.title}</span>
                  </button>
                ))}
              </div>
            )}
          </TiltCard3D>

          <TiltCard3D maxTilt={1.5} className="glass-panel rounded-[26px] p-5">
            <h2 className="mb-3 font-display text-base font-semibold">{t('checkin.dailyNote')}</h2>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t('checkin.mood')}</span>
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdateCheckin({ mood: m })}
                  className={`rounded-xl px-3 py-1 text-xs font-medium transition-colors ${
                    checkin.mood === m
                      ? 'bg-emerald-600 text-white'
                      : 'bg-black/[0.05] text-slate-700 hover:bg-black/[0.09] dark:bg-white/[0.07] dark:text-slate-300'
                  }`}
                >
                  {t(`moods.${m}`)}
                </button>
              ))}
            </div>
            <textarea
              rows={4}
              value={checkin.daily_note}
              onChange={(e) => onUpdateCheckin({ daily_note: e.target.value })}
              placeholder={t('checkin.notePlaceholder')}
              className="w-full rounded-2xl border border-black/10 bg-white/60 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-black/25 dark:text-white"
            />
          </TiltCard3D>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <TiltCard3D maxTilt={1.8} className="glass-panel rounded-[26px] p-5">
            <h2 className="mb-3 font-display text-base font-semibold">{t('checkin.prayerRecords')}</h2>
            <div className="space-y-2">
              {PRAYER_ORDER.map((prayer) => {
                const st = prayerStatuses[prayer];
                return (
                  <div key={prayer} className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium">{t(`prayers.${prayer}`)}</span>
                    <div className="flex items-center gap-1 rounded-xl bg-black/[0.04] p-1 dark:bg-white/[0.06]">
                      {(['prayed', 'late', 'missed', 'pending'] as PrayerStatus[]).map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => onMarkPrayer(prayer, option)}
                          className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                            st === option
                              ? option === 'prayed'
                                ? 'bg-emerald-600 text-white'
                                : option === 'late'
                                ? 'bg-[#b48a3e] text-white'
                                : option === 'missed'
                                ? 'bg-rose-600 text-white'
                                : 'bg-slate-600 text-white'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          {t(`prayers.status.${option}`)}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </TiltCard3D>

          <TiltCard3D maxTilt={1.8} className="glass-panel rounded-[26px] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">{t('checkin.habitCompletion')}</h2>
              <span className="font-mono-nums text-xs text-slate-500">{habitsDoneCount}/{state.habits.length}</span>
            </div>
            <div className="space-y-2">
              {state.habits.map((h) => {
                const done = state.habitLogs.some((l) => l.habit_id === h.id && l.log_date === today && l.completed);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onToggleHabitToday(h.id)}
                    className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-start text-sm transition-colors ${
                      done
                        ? 'bg-emerald-600/15 font-medium text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                        : 'bg-black/[0.04] text-slate-700 hover:bg-black/[0.08] dark:bg-white/[0.05] dark:text-slate-200'
                    }`}
                  >
                    <span>{h.name}</span>
                    <span className="text-xs">{done ? t('common.completed') : t('checkin.markDone')}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 border-t border-black/[0.07] pt-4 dark:border-white/[0.08]">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5 text-emerald-600" />
                  {t('checkin.waterIntake')}
                </span>
                <span className="font-mono-nums">
                  {checkin.water_ml} / {state.profile.hydration_goal_ml} {t('common.ml')}
                </span>
              </div>
              <div className="mt-2 flex gap-2">
                {[250, 500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => onUpdateCheckin({ water_ml: checkin.water_ml + amt })}
                    className="flex-1 rounded-xl bg-emerald-600/15 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-600/25 dark:text-emerald-200"
                  >
                    +{amt} {t('common.ml')}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onUpdateCheckin({ water_ml: 0 })}
                  className="rounded-xl bg-black/[0.05] px-3 py-1.5 text-xs text-slate-600 hover:bg-black/10 dark:bg-white/[0.07] dark:text-slate-300"
                >
                  {t('common.reset')}
                </button>
              </div>
            </div>
          </TiltCard3D>

          <TiltCard3D maxTilt={1.8} className="glass-panel rounded-[26px] p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-semibold">
              <Award className="h-4 w-4 text-[#b48a3e] dark:text-[#d4af63]" />
              {t('checkin.achievementsToday')}
            </h2>
            <form onSubmit={handleAddAchievement} className="mb-3 flex gap-2">
              <input
                type="text"
                value={newAchievement}
                onChange={(e) => setNewAchievement(e.target.value)}
                placeholder={t('checkin.achievementPlaceholder')}
                className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white/60 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-black/25 dark:text-white"
              />
              <button
                type="submit"
                className="flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-600"
              >
                <Plus className="h-3.5 w-3.5" />
                {t('common.add')}
              </button>
            </form>
            <div className="space-y-1.5">
              {checkin.achievements.map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl bg-black/[0.04] px-3 py-2 text-xs dark:bg-white/[0.05]"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    aria-label={t('checkin.removeAchievement')}
                    onClick={() =>
                      onUpdateCheckin({
                        achievements: checkin.achievements.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </TiltCard3D>
        </div>
      </div>
    </div>
  );
};
