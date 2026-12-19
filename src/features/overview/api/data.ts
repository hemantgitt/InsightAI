import 'server-only';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { fetchTasks } from '@/features/kanban/api/tasks';
import { supabase } from '@/lib/supabase';

export type Range = '7d' | '30d' | '12m';
export type Point = { label: string; tasks: number };

type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
};

const DAY = 24 * 60 * 60 * 1000;
const dayKey = (date: Date) => date.toISOString().slice(0, 10);

/** Counts items per day for the last `days` days, oldest first. */
function perDay(dates: string[], days: number, label: (date: Date) => string): Point[] {
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.now() - (days - 1 - i) * DAY);
    const key = dayKey(date);
    return { label: label(date), tasks: dates.filter((d) => dayKey(new Date(d)) === key).length };
  });
}

/** Counts items per calendar month for the last 12 months, oldest first. */
function perMonth(dates: string[]): Point[] {
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (11 - i), 1));
    const key = dayKey(month).slice(0, 7);
    return {
      label: month.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      tasks: dates.filter((d) => dayKey(new Date(d)).startsWith(key)).length
    };
  });
}

/** Running total at the end of each of the last 12 days, for the small KPI charts. */
function runningTotal(dates: string[]) {
  return Array.from({ length: 12 }, (_, i) => {
    const key = dayKey(new Date(Date.now() - (11 - i) * DAY));
    return dates.filter((d) => dayKey(new Date(d)) <= key).length;
  });
}

function countBy<T>(items: T[], keyOf: (item: T) => string) {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(keyOf(item), (counts.get(keyOf(item)) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

export const OVERVIEW_TAG = 'overview';

async function readOverview() {
  const [tasks, taskDates, members] = await Promise.all([
    fetchTasks(),
    supabase.from('tasks').select('id,created_at'),
    supabase.from('team_members').select('id,name,email,role,status,created_at')
  ]);
  if (taskDates.error) throw new Error(taskDates.error.message);
  if (members.error) throw new Error(members.error.message);

  const createdAt = new Map(
    taskDates.data.map((row) => [String(row.id), row.created_at as string])
  );
  const dates = [...createdAt.values()];
  const team = members.data as Member[];
  const done = tasks.filter((task) => task.status === 'done');
  const today = dayKey(new Date());

  const count = (status: string, priority: string) =>
    tasks.filter((t) => t.status === status && t.priority === priority).length;

  return {
    created: {
      '7d': perDay(dates, 7, (d) =>
        d.toLocaleString('en-US', { weekday: 'short', timeZone: 'UTC' })
      ),
      '30d': perDay(dates, 30, (d) => String(d.getUTCDate())),
      '12m': perMonth(dates)
    } satisfies Record<Range, Point[]>,
    totalTasks: tasks.length,
    doneTasks: done.length,
    overdueTasks: tasks.filter((t) => t.status !== 'done' && t.dueDate && t.dueDate < today).length,
    inProgressTasks: tasks.filter((t) => t.status === 'in_progress').length,
    teamSize: team.length,
    activeMembers: team.filter((m) => m.status === 'active').length,
    taskSpark: runningTotal(dates),
    teamSpark: runningTotal(team.map((m) => m.created_at)),
    doneSpark: runningTotal(done.map((t) => createdAt.get(t.id) ?? new Date().toISOString())),
    assignees: countBy(tasks, (t) => t.assignee ?? 'Unassigned').slice(0, 5),
    roles: countBy(team, (m) => m.role),
    priorities: (['high', 'medium', 'low'] as const).map((priority) => ({
      priority,
      tasks: tasks.filter((t) => t.priority === priority).length
    })),
    statusByPriority: (
      [
        ['backlog', 'Backlog'],
        ['todo', 'To Do'],
        ['in_progress', 'In Progress'],
        ['done', 'Done']
      ] as const
    ).map(([status, label]) => ({
      status: label,
      high: count(status, 'high'),
      medium: count(status, 'medium'),
      low: count(status, 'low')
    })),
    recentMembers: [...team].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5),
    recentTasks: [...tasks]
      .sort((a, b) => (createdAt.get(b.id) ?? '').localeCompare(createdAt.get(a.id) ?? ''))
      .slice(0, 4)
      .map((t) => ({ id: t.id, title: t.title, date: (createdAt.get(t.id) ?? '').slice(0, 10) }))
  };
}

// The same for every signed-in user, so it's cached for 60 seconds and cleared on writes.
const readCachedOverview = unstable_cache(readOverview, [OVERVIEW_TAG], {
  revalidate: 60,
  tags: [OVERVIEW_TAG]
});

// cache(): the tiles and the four slots share one cache read per request.
export const getOverview = cache(() => readCachedOverview());

export type Overview = Awaited<ReturnType<typeof readOverview>>;
