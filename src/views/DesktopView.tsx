import React, { useState } from 'react';
import { format } from 'date-fns';
import { ar as arDateLocale, enUS as enDateLocale } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import {
  Check,
  Droplets,
  Plus,
  Timer,
  ArrowUpRight,
  MoonStar,
  ClipboardCheck,
  BarChart3,
  Wrench,
  Target,
  Repeat,
  MapPin,
  X,
} from 'lucide-react';
import type {
  AppRoute,
  PrayerName,
  PrayerStatus,
  WorkspaceState,
} from '../types/redora';
import type { PrayerScheduleItem } from '../lib/prayerTimes';
import { formatHijriDate, formatPrayerTime, localizeCityName, resolveProfileTimezone } from '../lib/prayerTimes';
import { formatLocationSummary } from '../lib/egyptLocations';
import { formatNum, type Locale, type NumeralSystem } from '../lib/i18n';
import { TiltCard3D, MagneticButton } from '../components/Spatial3D';
import { ContactSection } from '../components/ContactSection';

interface DesktopViewProps {
  state: WorkspaceState;
  locale: Locale;
  numerals: NumeralSystem;
  now: Date;
  schedule: PrayerScheduleItem[];
  nextPrayer: { prayer: PrayerScheduleItem; countdown: string; shortCountdown: string };
  prayerStatuses: Record<PrayerName, PrayerStatus>;
  onMarkPrayer: (name: PrayerName, status: PrayerStatus) => void;
  onToggleTask: (id: string) => void;
  onAddWater: (amountMl: number) => void;
  onToggleHabitToday: (habitId: string) => void;
  onNavigate: (route: AppRoute) => void;
  focusSecondsLeft: number;
  focusRunning: boolean;
  onToggleFocus: () => void;
  isCloudActive: boolean;
}

export const DesktopView: React.FC<DesktopViewProps> = ({
  state,
  locale,
  numerals,
  now,
  schedule,
  nextPrayer,
  prayerStatuses,
  onMarkPrayer,
  onToggleTask,
  onAddWater,
  onToggleHabitToday,
  onNavigate,
  focusSecondsLeft,
  focusRunning,
  onToggleFocus,
  isCloudActive,
}) => {
  const { t } = useTranslation();
  const isAr = locale === 'ar';
  const num = (v: number | string) => formatNum(v, numerals);
  const [onboardingDismissed, setOnboardingDismissed] = useState(
    () => typeof window !== 'undefined' && window.localStorage.getItem('redora_onboarding_dismissed') === '1'
  );

  const today = format(now, 'yyyy-MM-dd');
  const checkin = state.checkins.find((c) => c.checkin_date === today);
  const waterMl = checkin?.water_ml ?? 0;
  const waterGoal = state.profile.hydration_goal_ml || 2500;
  const waterPct = Math.min(100, Math.round((waterMl / waterGoal) * 100));

  const todayTasks = state.tasks.slice(0, 5);
  const completedTasksCount = state.tasks.filter((tk) => tk.completed).length;
  const remainingTasksCount = Math.max(0, state.tasks.length - completedTasksCount);
  const prayedCount = Object.values(prayerStatuses).filter((s) => s === 'prayed' || s === 'late').length;
  const remainingPrayersCount = Math.max(0, 5 - prayedCount);
  const habitsDoneToday = state.habits.filter((h) =>
    state.habitLogs.some((l) => l.habit_id === h.id && l.log_date === today && l.completed)
  ).length;

  const hour = now.getHours();
  const greetingKey =
    hour < 12
      ? 'desktop.companion.morningGreeting'
      : hour < 17
      ? 'desktop.companion.afternoonGreeting'
      : 'desktop.companion.eveningGreeting';
  const greeting = `${t(greetingKey)}, ${state.profile.display_name}`;

  const allDone = remainingTasksCount === 0 && remainingPrayersCount === 0;
  const headline = allDone
    ? t('desktop.companion.allDoneHeadline')
    : t('desktop.companion.steadyHeadline');
  const body = allDone
    ? t('desktop.companion.allDoneBody')
    : t('desktop.companion.steadyBody', {
        tasks: num(remainingTasksCount),
        prayers: num(remainingPrayersCount),
      });

  const waterRemaining = Math.max(0, waterGoal - waterMl);
  const prompts = [
    { kind: t('desktop.companion.kindPrayer'), text: t('desktop.companion.promptPrayer') },
    {
      kind: t('desktop.companion.kindHydration'),
      text: t('desktop.companion.promptWater', { remaining: num(waterRemaining) }),
    },
    { kind: t('desktop.companion.kindFocus'), text: t('desktop.companion.promptFocus') },
  ];

  const locationLabel = formatLocationSummary(state.profile, locale) || localizeCityName(state.profile.city, locale);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formattedDate = format(now, 'EEEE, d MMMM yyyy', {
    locale: isAr ? arDateLocale : enDateLocale,
  });

  const showOnboarding = !onboardingDismissed && !state.profile.governorate_id && !state.profile.custom_locality;

  return (
    <div className="mx-auto max-w-[1240px] space-y-5">
      {/* Gentle first-time onboarding bar for setting user's own Egypt location */}
      {showOnboarding && (
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 px-4 py-3 text-xs">
          <button
            type="button"
            onClick={() => onNavigate('account')}
            className="flex items-center gap-2 text-start text-slate-800 hover:underline dark:text-slate-100"
          >
            <MapPin className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{t('account.onboardingBanner')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setOnboardingDismissed(true);
              window.localStorage.setItem('redora_onboarding_dismissed', '1');
            }}
            aria-label={t('account.dismissOnboarding')}
            className="rounded-lg p-1 text-slate-500 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Companion Greeting & Focal Anchor */}
      <TiltCard3D maxTilt={2.2} className="glass-panel rounded-[28px] p-6 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2 text-start">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>{formattedDate}</span>
              <span aria-hidden="true">·</span>
              <span>{formatHijriDate(now, locale, resolveProfileTimezone(state.profile), numerals)}</span>
              <span aria-hidden="true">·</span>
              <span>{locationLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{isCloudActive ? t('desktop.supabaseSync') : t('desktop.localWorkspace')}</span>
            </div>
            <h1 className="font-display text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {greeting}
            </h1>
            <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
              <strong className="font-semibold text-emerald-800 dark:text-emerald-300">
                {headline}
              </strong>{' '}
              {body}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <MagneticButton
              type="button"
              onClick={() => onNavigate('checkin')}
              className="flex items-center gap-2 rounded-2xl bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 whitespace-nowrap shrink-0"
            >
              {t('desktop.dailyCheckin')}
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>
            <MagneticButton
              type="button"
              onClick={() => onNavigate('islamic')}
              className="rounded-2xl border border-black/10 bg-white/50 px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-white/80 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.12] whitespace-nowrap shrink-0"
            >
              {t('desktop.islamicCenter')}
            </MagneticButton>
          </div>
        </div>

        {/* Clean 4-column summary row */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-black/[0.07] pt-5 sm:grid-cols-4 dark:border-white/[0.09] text-start">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('desktop.tasksCompleted')}</div>
            <div className="mt-1 font-mono-nums text-2xl font-semibold text-slate-900 dark:text-white">
              {num(completedTasksCount)}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400"> / {num(state.tasks.length)}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('desktop.habitsToday')}</div>
            <div className="mt-1 font-mono-nums text-2xl font-semibold text-slate-900 dark:text-white">
              {num(habitsDoneToday)}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400"> / {num(state.habits.length)}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('desktop.prayersLogged')}</div>
            <div className="mt-1 font-mono-nums text-2xl font-semibold text-emerald-700 dark:text-emerald-400">
              {num(prayedCount)}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400"> / {num(5)}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('desktop.nextPrayer')}</div>
            <div className="mt-1 font-mono-nums text-2xl font-semibold text-[#9a732f] dark:text-[#d4af63]">
              {t(`prayers.${nextPrayer.prayer.name}`)}
              <span className="ms-2 text-sm font-normal">{nextPrayer.shortCountdown}</span>
            </div>
          </div>
        </div>
      </TiltCard3D>

      {/* Primary Desktop Widgets Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <TiltCard3D maxTilt={2.5} className="glass-panel rounded-[26px] p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t('desktop.todaysPriorities')}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              {t('desktop.manageAll')}
            </button>
          </div>
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {todayTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-3 py-3">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-start"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      task.completed
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-400/60 dark:border-white/25'
                    }`}
                  >
                    {task.completed && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`truncate text-sm font-medium ${
                        task.completed
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t(`categories.${task.category}`, { defaultValue: task.category })} · {t(`priorities.${task.priority}`)}
                    </div>
                  </div>
                </button>
                {task.due_date && (
                  <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                    {task.due_date === today ? t('common.today') : task.due_date.slice(5)}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-black/[0.07] pt-4 dark:border-white/[0.08]">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('desktop.dailyHabits')}</h3>
              <button
                type="button"
                onClick={() => onNavigate('habits')}
                className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
              >
                {t('desktop.viewStreaks')}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {state.habits.slice(0, 4).map((habit) => {
                const done = state.habitLogs.some(
                  (l) => l.habit_id === habit.id && l.log_date === today && l.completed
                );
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => onToggleHabitToday(habit.id)}
                    className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-start text-xs font-medium transition-colors ${
                      done
                        ? 'bg-emerald-600/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                        : 'bg-black/[0.04] text-slate-700 hover:bg-black/[0.07] dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.09]'
                    }`}
                  >
                    <span className="truncate">{habit.name}</span>
                    <span>{done ? t('common.done') : t('common.log')}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </TiltCard3D>

        <div className="space-y-5 lg:col-span-5">
          <TiltCard3D maxTilt={3.2} className="glass-panel rounded-[26px] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {t('desktop.prayerSchedule')}
              </h2>
              <span className="text-xs text-[#9a732f] dark:text-[#d4af63]">
                {t(`prayers.methods.${state.profile.prayer_method}`)}
              </span>
            </div>
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {schedule.map((p) => {
                const st = prayerStatuses[p.name];
                const isNext = nextPrayer.prayer.name === p.name;
                return (
                  <div key={p.name} className="flex items-center justify-between py-2.5 text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-medium ${
                          isNext
                            ? 'text-[#9a732f] dark:text-[#d4af63]'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {t(`prayers.${p.name}`)}
                      </span>
                      {isNext && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          · {t('desktop.nextLabel')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-nums text-xs text-slate-600 dark:text-slate-300">
                        {formatPrayerTime(p, resolveProfileTimezone(state.profile), locale, numerals)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onMarkPrayer(p.name, st === 'prayed' ? 'pending' : 'prayed')
                        }
                        className={`min-w-[64px] rounded-xl px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          st === 'prayed'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-black/[0.05] text-slate-700 hover:bg-black/[0.1] dark:bg-white/[0.08] dark:text-slate-200 dark:hover:bg-white/[0.14]'
                        }`}
                      >
                        {st === 'prayed' ? t('desktop.prayed') : t('desktop.mark')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </TiltCard3D>

          <div className="grid grid-cols-2 gap-4">
            <TiltCard3D maxTilt={5} className="glass-panel flex flex-col justify-between rounded-[24px] p-4">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{t('desktop.hydration')}</span>
                  <Droplets className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="mt-2 font-mono-nums text-2xl font-semibold text-slate-900 dark:text-white">
                  {num(waterMl)}
                  <span className="text-xs font-normal text-slate-500"> {t('common.ml')}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${waterPct}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => onAddWater(250)}
                className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-emerald-600/15 py-2 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-600/25 dark:bg-emerald-500/20 dark:text-emerald-200"
              >
                <Plus className="h-3.5 w-3.5" />
                {num(250)} {t('common.ml')}
              </button>
            </TiltCard3D>

            <TiltCard3D maxTilt={5} className="glass-panel flex flex-col justify-between rounded-[24px] p-4">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{t('desktop.focusBlock')}</span>
                  <Timer className="h-4 w-4 text-[#b48a3e] dark:text-[#d4af63]" />
                </div>
                <div className="mt-2 font-mono-nums text-2xl font-semibold text-slate-900 dark:text-white">
                  {formatTimer(focusSecondsLeft)}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {focusRunning ? t('desktop.focusRunning') : t('desktop.focusReady')}
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleFocus}
                className="mt-3 w-full rounded-xl bg-black/[0.06] py-2 text-xs font-medium text-slate-900 transition-colors hover:bg-black/[0.11] dark:bg-white/[0.1] dark:text-white dark:hover:bg-white/[0.16]"
              >
                {focusRunning ? t('desktop.pauseTimer') : t('desktop.startFocus')}
              </button>
            </TiltCard3D>
          </div>
        </div>
      </div>

      {/* App Launcher & Companion Prompts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <TiltCard3D maxTilt={2.2} className="glass-panel rounded-[26px] p-5 lg:col-span-5">
          <h2 className="mb-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            {t('desktop.companionNotes')}
          </h2>
          <div className="space-y-2.5">
            {prompts.map((prompt, i) => (
              <div
                key={i}
                className="rounded-2xl bg-black/[0.035] px-3.5 py-3 text-start text-xs leading-relaxed text-slate-700 dark:bg-white/[0.05] dark:text-slate-200"
              >
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {prompt.kind}
                </span>
                <span className="mx-1.5 text-slate-400">·</span>
                {prompt.text}
              </div>
            ))}
          </div>
        </TiltCard3D>

        <TiltCard3D maxTilt={2.2} className="glass-panel rounded-[26px] p-5 lg:col-span-7">
          <h2 className="mb-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            {t('desktop.quickLauncher')}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { label: t('desktop.dailyCheckin'), sub: t('desktop.dailyCheckinSub'), route: 'checkin' as AppRoute, icon: ClipboardCheck },
              { label: t('routes.habits'), sub: t('desktop.habitsSub'), route: 'habits' as AppRoute, icon: Repeat },
              { label: t('routes.goals'), sub: t('desktop.goalsSub'), route: 'goals' as AppRoute, icon: Target },
              { label: t('routes.analytics'), sub: t('desktop.analyticsSub'), route: 'analytics' as AppRoute, icon: BarChart3 },
              { label: t('desktop.islamicCenter'), sub: t('desktop.islamicCenterSub'), route: 'islamic' as AppRoute, icon: MoonStar },
              { label: t('routes.utilities'), sub: t('desktop.utilitiesSub'), route: 'utilities' as AppRoute, icon: Wrench },
            ].map(({ label, sub, route, icon: Icon }) => (
              <button
                key={route}
                type="button"
                onClick={() => onNavigate(route)}
                className="flex flex-col items-start gap-2 rounded-2xl bg-black/[0.035] p-3.5 text-start transition-colors hover:bg-emerald-600/12 dark:bg-white/[0.045] dark:hover:bg-emerald-500/15"
              >
                <Icon className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">{label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{sub}</div>
                </div>
              </button>
            ))}
          </div>
        </TiltCard3D>
      </div>

      {/* Homepage Contact & Social Media Section */}
      <ContactSection />
    </div>
  );
};
