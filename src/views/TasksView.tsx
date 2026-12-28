import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Plus, Trash2, Pencil, Search, X } from 'lucide-react';
import type { Task, TaskPriority } from '../types/redora';
import { TiltCard3D } from '../components/Spatial3D';

interface TasksViewProps {
  tasks: Task[];
  onAddTask: (payload: Omit<Task, 'id' | 'user_id' | 'created_at' | 'completed' | 'completed_at'>) => void;
  onUpdateTask: (id: string, patch: Partial<Task>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const CATEGORIES = ['Personal', 'Spiritual', 'Study', 'Work', 'Planning', 'Setup', 'Health'];

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState('Personal');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'done'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const filtered = useMemo(() => {
    return tasks.filter((tk) => {
      if (statusFilter === 'active' && tk.completed) return false;
      if (statusFilter === 'done' && !tk.completed) return false;
      if (priorityFilter !== 'all' && tk.priority !== priorityFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          tk.title.toLowerCase().includes(q) ||
          tk.category.toLowerCase().includes(q) ||
          tk.notes.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tasks, statusFilter, priorityFilter, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      title: title.trim(),
      notes: notes.trim(),
      priority,
      category,
      due_date: dueDate || null,
    });
    setTitle('');
    setNotes('');
  };

  return (
    <div className="mx-auto max-w-[1120px] space-y-5">
      <TiltCard3D maxTilt={1.6} className="glass-panel rounded-[28px] p-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight">{t('tasks.title')}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('tasks.subtitle')}</p>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('tasks.titlePlaceholder')}
            className="rounded-xl border border-black/10 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none md:col-span-5 dark:border-white/10 dark:bg-black/25 dark:text-white"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none md:col-span-2 dark:border-white/10 dark:bg-black/35 dark:text-white"
          >
            <option value="high">{t('priorities.high')}</option>
            <option value="medium">{t('priorities.medium')}</option>
            <option value="low">{t('priorities.low')}</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none md:col-span-2 dark:border-white/10 dark:bg-black/35 dark:text-white"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{t(`categories.${c}`, { defaultValue: c })}</option>
            ))}
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 font-mono-nums text-sm text-slate-900 focus:border-emerald-500 focus:outline-none md:col-span-2 dark:border-white/10 dark:bg-black/25 dark:text-white"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600 md:col-span-1 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            {t('common.add')}
          </button>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('tasks.notesPlaceholder')}
            className="rounded-xl border border-black/10 bg-white/50 px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none md:col-span-12 dark:border-white/10 dark:bg-black/20 dark:text-slate-200"
          />
        </form>
      </TiltCard3D>

      <TiltCard3D maxTilt={1.4} className="glass-panel rounded-[28px] p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-black/[0.045] p-1 dark:bg-white/[0.06]">
            {([
              ['all', t('tasks.filterAll')],
              ['active', t('tasks.filterActive')],
              ['done', t('tasks.filterDone')],
            ] as const).map(([s, label]) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === s
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
              className="rounded-xl border border-black/10 bg-white/60 px-3 py-1.5 text-xs dark:border-white/10 dark:bg-black/30"
            >
              <option value="all">{t('priorities.all')}</option>
              <option value="high">{t('priorities.high')}</option>
              <option value="medium">{t('priorities.medium')}</option>
              <option value="low">{t('priorities.low')}</option>
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('tasks.searchPlaceholder')}
                className="rounded-xl border border-black/10 bg-white/60 py-1.5 pe-3 ps-8 text-xs focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-black/25"
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {t('tasks.empty')}
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {filtered.map((task) => (
              <div key={task.id} className="flex items-start justify-between gap-3 py-3.5">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={task.completed ? t('tasks.markIncomplete') : t('tasks.markComplete')}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      task.completed
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-400/60 dark:border-white/25'
                    }`}
                  >
                    {task.completed && <Check className="h-3.5 w-3.5" />}
                  </button>

                  <div className="min-w-0 flex-1 text-start">
                    {editingId === task.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="min-w-0 flex-1 rounded-lg border border-emerald-500 bg-white/80 px-2.5 py-1 text-sm text-slate-900 dark:bg-black/40 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (editTitle.trim()) onUpdateTask(task.id, { title: editTitle.trim() });
                            setEditingId(null);
                          }}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white"
                        >
                          {t('common.save')}
                        </button>
                        <button
                          type="button"
                          aria-label={t('common.cancel')}
                          onClick={() => setEditingId(null)}
                          className="p-1 text-slate-400 hover:text-slate-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div
                          className={`text-sm font-medium ${
                            task.completed
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {task.title}
                        </div>
                        {task.notes && (
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {task.notes}
                          </p>
                        )}
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>{t(`categories.${task.category}`, { defaultValue: task.category })}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              task.priority === 'high'
                                ? 'text-rose-600 dark:text-rose-400'
                                : task.priority === 'medium'
                                ? 'text-[#9a732f] dark:text-[#d4af63]'
                                : ''
                            }
                          >
                            {t(`priorities.${task.priority}`)}
                          </span>
                          {task.due_date && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-nums">{t('tasks.due')} {task.due_date}</span>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={t('tasks.editTask')}
                    onClick={() => {
                      setEditingId(task.id);
                      setEditTitle(task.title);
                    }}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-black/5 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={t('tasks.deleteTask')}
                    onClick={() => onDeleteTask(task.id)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </TiltCard3D>
    </div>
  );
};
