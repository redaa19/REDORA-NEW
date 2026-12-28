import type { WorkspaceState } from '../types/redora';
import { format } from 'date-fns';

export interface CompanionInsight {
  greeting: string;
  headline: string;
  body: string;
  prompts: Array<{ kind: 'water' | 'study' | 'achievement' | 'prayer'; text: string }>;
}

export function buildCompanionInsight(state: WorkspaceState, now: Date): CompanionInsight {
  const hour = now.getHours();
  const today = format(now, 'yyyy-MM-dd');
  const firstName = state.profile.display_name.split(' ')[0] || 'Friend';

  const greeting =
    hour < 5
      ? `Peace be upon you, ${firstName}`
      : hour < 12
      ? `Good morning, ${firstName}`
      : hour < 17
      ? `Good afternoon, ${firstName}`
      : hour < 21
      ? `Good evening, ${firstName}`
      : `Wishing you calm, ${firstName}`;

  const todayCompletedTasks = state.tasks.filter((t) => t.completed && (!t.due_date || t.due_date === today)).length;
  const totalPendingTasks = state.tasks.filter((t) => !t.completed).length;
  const todayHabitsDone = state.habitLogs.filter((l) => l.log_date === today && l.completed).length;
  const todayPrayers = state.prayerLogs.filter((l) => l.log_date === today && (l.status === 'prayed' || l.status === 'late')).length;
  const checkin = state.checkins.find((c) => c.checkin_date === today);
  const waterMl = checkin?.water_ml ?? 0;
  const goalMl = state.profile.hydration_goal_ml || 2500;

  let headline = 'Begin gently with one meaningful intention.';
  let body = `You have ${totalPendingTasks} open tasks waiting and ${todayPrayers} of 5 prayers logged today.`;

  if (todayPrayers === 5 && todayCompletedTasks >= 2) {
    headline = 'A grounded, disciplined day.';
    body = `All 5 daily prayers are recorded alongside ${todayCompletedTasks} completed tasks and ${todayHabitsDone} habits.`;
  } else if (todayCompletedTasks >= 3) {
    headline = 'Strong momentum today.';
    body = `${todayCompletedTasks} tasks finished and ${todayHabitsDone} habits logged. Keep a calm pace before your next prayer.`;
  } else if (todayHabitsDone > 0) {
    headline = 'Small consistency compounds quietly.';
    body = `You have checked off ${todayHabitsDone} habit${todayHabitsDone === 1 ? '' : 's'} today. Protect 25 minutes for your top priority.`;
  }

  const prompts: CompanionInsight['prompts'] = [];

  if (waterMl < goalMl) {
    const remaining = Math.max(0, goalMl - waterMl);
    prompts.push({
      kind: 'water',
      text: `Hydration check: ${waterMl} / ${goalMl} ml logged (${remaining} ml remaining). Take a glass of water.`,
    });
  } else {
    prompts.push({
      kind: 'achievement',
      text: `Daily hydration goal achieved (${waterMl} ml). Well done staying consistent.`,
    });
  }

  if (totalPendingTasks > 0) {
    const highPriority = state.tasks.find((t) => !t.completed && t.priority === 'high');
    prompts.push({
      kind: 'study',
      text: highPriority
        ? `Focus block suggestion: 25 minutes on “${highPriority.title}”.`
        : `Focus block suggestion: pick one open task for a quiet 25-minute session.`,
    });
  }

  if (todayPrayers < 5) {
    prompts.push({
      kind: 'prayer',
      text: `${todayPrayers} of 5 prayers logged today. Pause work early when the next prayer draws near.`,
    });
  } else {
    prompts.push({
      kind: 'achievement',
      text: 'All 5 prayers logged for today. Alhamdulillah.',
    });
  }

  return { greeting, headline, body, prompts };
}
