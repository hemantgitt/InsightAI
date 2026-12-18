import { supabase } from '@/lib/supabase';

export type Status = 'backlog' | 'todo' | 'in_progress' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export type Task = {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: Status;
  position: number;
  assignee?: string;
  dueDate?: string;
};

type TaskRow = {
  id: string | number;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  assignee_name: string | null;
  due_date: string | null;
  position: number;
  created_at: string;
};

const TABLE = 'tasks';

function toTask(row: TaskRow): Task {
  return {
    id: String(row.id),
    title: row.title,
    description: row.description ?? undefined,
    status: row.status,
    priority: row.priority,
    position: row.position,
    assignee: row.assignee_name ?? undefined,
    dueDate: row.due_date ?? undefined
  };
}

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('position', { ascending: true });

  if (error) throw new Error(error.message);
  return (data as TaskRow[]).map(toTask);
}

export async function saveTaskMoves(
  moves: { id: string; status: Status; position: number }[]
): Promise<void> {
  const results = await Promise.all(
    moves.map(({ id, status, position }) =>
      supabase.from(TABLE).update({ status, position }).eq('id', id).select('id')
    )
  );

  for (const { data, error } of results) {
    if (error) throw new Error(error.message);
    // A row update that matches nothing is silently ignored by Supabase when
    // Row Level Security blocks it, so treat zero rows as a failure.
    if (!data || data.length === 0) {
      throw new Error('Change was not saved. Check the tasks table update policy.');
    }
  }
}

export async function insertTask(input: {
  title: string;
  description: string;
  position: number;
}): Promise<Task> {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      title: input.title,
      description: input.description || null,
      status: 'backlog',
      priority: 'medium',
      position: input.position
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return toTask(data as TaskRow);
}
