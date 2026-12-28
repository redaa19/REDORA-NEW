import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Check, Trash2 } from 'lucide-react';
import type { Goal, GoalHorizon, GoalMilestone } from '../types/redora';
import { TiltCard3D } from '../components/Spatial3D';

interface GoalsViewProps {
  goals: Goal[];
  milestones: GoalMilestone[];
  onAddGoal: (title: string, description: string, horizon: GoalHorizon, targetDate: string | null) => void;
  onDeleteGoal: (id: string) => void;
  onAddMilestone: (goalId: string, title: string) => void;
  onToggleMilestone: (id: string) => void;
  onDeleteMilestone: (id: string) => void;
}

const HORIZONS: GoalHorizon[] = ['daily', 'weekly', 'monthly', 'yearly'];

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  milestones,
  onAddGoal,
  onDeleteGoal,
  onAddMilestone,
  onToggleMilestone,
  onDeleteMilestone,
}) => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<'all' | GoalHorizon>('all');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [horizon, setHorizon] = useState<GoalHorizon>('weekly');
  const [targetDate, setTargetDate] = useState('');
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  const visibleGoals = filter === 'all' ? goals : goals.filter((g) => g.horizon === filter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddGoal(title.trim(), description.trim(), horizon, targetDate || null);
    setTitle('');
    setDescription('');
    setTargetDate('');
  };

  return (
    <div className="mx-auto max-w-[1140px] space-y-5">
      <TiltCard3D maxTilt={1.6} className="glass-panel rounded-[28px] p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-start">
            <h1 className="font-display text-2xl font-semibold tracking-tight">{t('goals.title')}</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('goals.subtitle')}</p>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-black/[0.045] p-1 dark:bg-white/[0.06]">
            {(['all', ...HORIZONS] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setFilter(h)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  filter === h
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t(`horizons.${h}`)}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAdd} className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('goals.titlePlaceholder')}
            className="rounded-xl border border-black/10 bg-white/70 px-3.5 py-2.5 text-sm md:col-span-5 dark:border-white/10 dark:bg-black/25"
          />
          <select
            value={horizon}
            onChange={(e) => setHorizon(e.target.value as GoalHorizon)}
            className="rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 text-sm md:col-span-2 dark:border-white/10 dark:bg-black/35"
          >
            {HORIZONS.map((h) => (
              <option key={h} value={h}>{t(`horizons.${h}`)}</option>
            ))}
          </select>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 font-mono-nums text-sm md:col-span-3 dark:border-white/10 dark:bg-black/25"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600 md:col-span-2"
          >
            <Plus className="h-4 w-4" />
            {t('goals.addGoal')}
          </button>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('goals.descriptionPlaceholder')}
            className="rounded-xl border border-black/10 bg-white/50 px-3.5 py-2 text-xs md:col-span-12 dark:border-white/10 dark:bg-black/20"
          />
        </form>
      </TiltCard3D>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {visibleGoals.map((goal) => {
          const items = milestones.filter((m) => m.goal_id === goal.id);
          const doneCount = items.filter((m) => m.completed).length;
          const pct = items.length ? Math.round((doneCount / items.length) * 100) : goal.progress;
          return (
            <TiltCard3D key={goal.id} maxTilt={2.6} className="glass-panel flex flex-col justify-between rounded-[26px] p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="text-start">
                    <div className="text-xs text-[#9a732f] dark:text-[#d4af63]">
                      {t(`horizons.${goal.horizon}`)} · {t('goals.goalSuffix')}
                      {goal.target_date ? ` · ${t('goals.due')} ${goal.target_date}` : ''}
                    </div>
                    <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {goal.title}
                    </h2>
                    {goal.description && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {goal.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={t('goals.deleteGoal')}
                    onClick={() => onDeleteGoal(goal.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span>{t('goals.milestones')} ({doneCount}/{items.length})</span>
                    <span className="font-mono-nums font-medium">{pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                    <div
                      className="h-full bg-emerald-600 transition-all dark:bg-emerald-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {items.map((ms) => (
                    <div key={ms.id} className="flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => onToggleMilestone(ms.id)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            ms.completed
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-400/60 dark:border-white/25'
                          }`}
                        >
                          {ms.completed && <Check className="h-3 w-3" />}
                        </span>
                        <span className={ms.completed ? 'text-slate-400 line-through' : ''}>
                          {ms.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={t('goals.deleteMilestone')}
                        onClick={() => onDeleteMilestone(ms.id)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = (milestoneInputs[goal.id] ?? '').trim();
                  if (!val) return;
                  onAddMilestone(goal.id, val);
                  setMilestoneInputs((prev) => ({ ...prev, [goal.id]: '' }));
                }}
                className="mt-4 flex gap-2 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]"
              >
                <input
                  type="text"
                  value={milestoneInputs[goal.id] ?? ''}
                  onChange={(e) =>
                    setMilestoneInputs((prev) => ({ ...prev, [goal.id]: e.target.value }))
                  }
                  placeholder={t('goals.addMilestonePlaceholder')}
                  className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white/60 px-3 py-1.5 text-xs dark:border-white/10 dark:bg-black/25"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-black/[0.07] px-3 py-1.5 text-xs font-medium hover:bg-black/[0.12] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
                >
                  {t('common.add')}
                </button>
              </form>
            </TiltCard3D>
          );
        })}
      </div>
    </div>
  );
};
