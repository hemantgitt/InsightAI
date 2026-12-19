import 'server-only';
import { fetchTasks, type Task } from '@/features/kanban/api/tasks';
import { supabase } from '@/lib/supabase';

type Member = { name: string; role: string; status: string };

const STATUS_LABEL = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done'
} as const;

const line = (t: Task) =>
  `• ${t.title} — ${t.assignee ?? 'Unassigned'}, ${STATUS_LABEL[t.status]}${t.dueDate ? `, due ${t.dueDate}` : ''}`;

const list = (heading: string, tasks: Task[], empty: string) =>
  tasks.length === 0
    ? empty
    : `${heading} (${tasks.length}):\n${tasks.slice(0, 8).map(line).join('\n')}${
        tasks.length > 8 ? `\n…and ${tasks.length - 8} more.` : ''
      }`;

const tally = (values: string[]) => {
  const counts: Record<string, number> = {};
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
  return Object.entries(counts).toSorted((a, b) => b[1] - a[1]);
};

/**
 * Answers a question about the team's tasks and members from the live database.
 * This is keyword matching, not a language model.
 */
export async function answerQuestion(question: string): Promise<string> {
  const [tasks, members] = await Promise.all([
    fetchTasks(),
    supabase.from('team_members').select('name,role,status')
  ]);
  if (members.error) throw new Error(members.error.message);
  const team = members.data as Member[];

  const q = question.toLowerCase();
  const has = (...words: string[]) => words.some((word) => q.includes(word));
  const open = tasks.filter((t) => t.status !== 'done');
  const today = new Date().toISOString().slice(0, 10);
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  // A person's name in the question: show their tasks.
  const names = [
    ...new Set([...team.map((m) => m.name), ...tasks.flatMap((t) => t.assignee ?? [])])
  ];
  const words = q.split(/[^\p{L}]+/u);
  const person = names.find((name) => words.includes(name.toLowerCase().split(' ')[0]));
  if (person) {
    return list(
      `Tasks for ${person}`,
      tasks.filter((t) => t.assignee === person),
      `${person} has no tasks assigned.`
    );
  }

  if (has('overdue', 'late', 'delayed')) {
    return list(
      'Overdue tasks',
      open.filter((t) => t.dueDate && t.dueDate < today),
      'Nothing is overdue.'
    );
  }
  if (has('due', 'deadline', 'this week', 'upcoming')) {
    return list(
      'Due in the next 7 days',
      open.filter((t) => t.dueDate && t.dueDate >= today && t.dueDate <= nextWeek),
      'Nothing is due in the next 7 days.'
    );
  }
  if (has('priority', 'urgent', 'important', 'focus')) {
    return list(
      'Open high-priority tasks',
      open.filter((t) => t.priority === 'high'),
      'There are no open high-priority tasks.'
    );
  }
  if (has('workload', 'busy', 'busiest', 'most tasks', 'assignee')) {
    const rows = tally(open.map((t) => t.assignee ?? 'Unassigned'));
    return rows.length === 0
      ? 'There are no open tasks.'
      : `Open tasks per person:\n${rows.map(([name, n]) => `• ${name}: ${n}`).join('\n')}`;
  }
  if (has('team', 'member', 'people', 'role')) {
    const roles = tally(team.map((m) => m.role));
    const active = team.filter((m) => m.status === 'active').length;
    return `The team has ${team.length} members, ${active} active.\n${roles
      .map(([role, n]) => `• ${role}: ${n}`)
      .join('\n')}`;
  }
  if (has('summary', 'status', 'progress', 'overview', 'how many', 'task')) {
    const done = tasks.length - open.length;
    const rate = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    const columns = Object.entries(STATUS_LABEL).map(
      ([status, label]) => `• ${label}: ${tasks.filter((t) => t.status === status).length}`
    );
    return `${done} of ${tasks.length} tasks are done (${rate}%).\n${columns.join('\n')}`;
  }

  return 'I can answer questions about your tasks and team. Try: "Give me a summary", "What is overdue?", "Who is busiest?" or type a person\'s first name.';
}
