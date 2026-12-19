import { create } from 'zustand';
import { fetchTasks, insertTask, saveTaskMoves, type Status, type Task } from '../api/tasks';
import { refreshOverview } from '@/features/overview/api/actions';

export type { Priority, Status, Task } from '../api/tasks';

export const COLUMN_ORDER: Status[] = ['backlog', 'todo', 'in_progress', 'done'];

export type Columns = Record<Status, Task[]>;

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

type KanbanState = {
  columns: Columns;
  loadStatus: LoadStatus;
  loadError: string | null;
  actionError: string | null;
  load: () => Promise<void>;
  // Local-only update used while dragging, so the card follows the pointer.
  setColumns: (columns: Columns) => void;
  // Called at drag end with the columns as they were when the drag started.
  // The screen already shows the new order; this saves it, or reverts it on failure.
  commitMove: (snapshot: Columns) => Promise<void>;
  addTask: (title: string, description: string) => Promise<void>;
  clearActionError: () => void;
};

const emptyColumns = (): Columns => ({
  backlog: [],
  todo: [],
  in_progress: [],
  done: []
});

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong.';

export const useTaskStore = create<KanbanState>()((set, get) => ({
  columns: emptyColumns(),
  loadStatus: 'idle',
  loadError: null,
  actionError: null,

  load: async () => {
    // React runs mount effects twice in development; don't fetch twice.
    const { loadStatus } = get();
    if (loadStatus === 'loading' || loadStatus === 'ready') return;

    set({ loadStatus: 'loading', loadError: null });
    try {
      const tasks = await fetchTasks();
      const columns = emptyColumns();
      for (const task of tasks) {
        if (COLUMN_ORDER.includes(task.status)) columns[task.status].push(task);
      }
      set({ columns, loadStatus: 'ready' });
    } catch (error) {
      set({ loadStatus: 'error', loadError: messageOf(error) });
    }
  },

  setColumns: (columns) => set({ columns }),

  commitMove: async (snapshot) => {
    const current = get().columns;
    const idsOf = (tasks: Task[]) => tasks.map((task) => task.id).join('|');

    // Only columns whose order or membership changed need saving.
    const touched = COLUMN_ORDER.filter((key) => idsOf(current[key]) !== idsOf(snapshot[key]));
    if (touched.length === 0) return;

    // Compare each card with its pre-drag state so only the cards that changed are saved.
    const before = new Map(
      COLUMN_ORDER.flatMap((key) => snapshot[key]).map((task) => [task.id, task])
    );

    const next: Columns = { ...current };
    const moves: { id: string; status: Status; position: number }[] = [];

    for (const key of touched) {
      next[key] = current[key].map((task, index) => {
        const old = before.get(task.id);
        if (!old || old.status !== key || old.position !== index) {
          moves.push({ id: task.id, status: key, position: index });
        }
        return { ...task, status: key, position: index };
      });
    }

    if (moves.length === 0) return;

    set({ columns: next, actionError: null });

    try {
      await saveTaskMoves(moves);
      void refreshOverview().catch(() => {});
    } catch (error) {
      set({
        columns: snapshot,
        actionError: `Could not save the move. ${messageOf(error)}`
      });
    }
  },

  addTask: async (title, description) => {
    const backlog = get().columns.backlog;
    const position = backlog.length ? Math.min(...backlog.map((task) => task.position)) - 1 : 0;

    const task = await insertTask({ title, description, position });
    void refreshOverview().catch(() => {});
    set((state) => ({
      columns: { ...state.columns, backlog: [task, ...state.columns.backlog] }
    }));
  },

  clearActionError: () => set({ actionError: null })
}));
