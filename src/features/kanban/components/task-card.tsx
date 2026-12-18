'use client';

import { Badge } from '@/components/ui/badge';
import { KanbanItem } from '@/components/ui/kanban';
import type { Task } from '../utils/store';

interface TaskCardProps extends Omit<React.ComponentProps<typeof KanbanItem>, 'value'> {
  task: Task;
}

function initialsOf(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function TaskCard({ task, ...props }: TaskCardProps) {
  // Due dates are stored as YYYY-MM-DD, so a string comparison is a date comparison.
  const isOverdue = !!task.dueDate && task.status !== 'done' && task.dueDate < todayISO();

  return (
    <KanbanItem
      key={task.id}
      value={task.id}
      {...props}
      render={<div className='bg-card rounded-md border p-3 shadow-xs' />}
    >
      <div className='flex flex-col gap-2'>
        <div className='flex items-center justify-between gap-2'>
          <span className='line-clamp-1 text-sm font-medium'>{task.title}</span>
          <Badge
            variant={
              task.priority === 'high'
                ? 'destructive'
                : task.priority === 'medium'
                  ? 'default'
                  : 'secondary'
            }
            className='pointer-events-none h-5 rounded-sm px-1.5 text-[11px] capitalize'
          >
            {task.priority}
          </Badge>
        </div>
        <div className='text-muted-foreground flex items-center justify-between text-xs'>
          {task.assignee && (
            <div className='flex items-center gap-1'>
              <div className='bg-primary/20 text-primary flex size-5 items-center justify-center rounded-full text-[9px] font-semibold'>
                {initialsOf(task.assignee)}
              </div>
              <span className='line-clamp-1'>{task.assignee}</span>
            </div>
          )}
          {task.dueDate && (
            <time
              className={
                isOverdue
                  ? 'text-destructive text-[10px] font-medium tabular-nums'
                  : 'text-[10px] tabular-nums'
              }
            >
              {task.dueDate}
            </time>
          )}
        </div>
      </div>
    </KanbanItem>
  );
}
