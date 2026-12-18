'use client';

import { useEffect, useRef } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Kanban, KanbanBoard as KanbanBoardPrimitive, KanbanOverlay } from '@/components/ui/kanban';
import { Skeleton } from '@/components/ui/skeleton';
import { COLUMN_ORDER, type Columns, useTaskStore } from '../utils/store';
import { TaskColumn } from './board-column';
import { TaskCard } from './task-card';

export function KanbanBoard() {
  const {
    columns,
    setColumns,
    loadStatus,
    loadError,
    actionError,
    load,
    commitMove,
    clearActionError
  } = useTaskStore();
  const containerRef = useRef<HTMLDivElement>(null);
  // Columns as they were when the current drag started, used to save or revert the move.
  const dragStartRef = useRef<Columns | null>(null);

  useEffect(() => {
    void load();
  }, [load]);

  // dnd-kit does not report a keyboard cancel (Escape) to onDragEnd, so put the
  // board back to its pre-drag order here, otherwise the screen and the database differ.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !dragStartRef.current) return;
      setColumns(dragStartRef.current);
      dragStartRef.current = null;
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setColumns]);

  if (loadStatus === 'error') {
    return (
      <Alert variant='destructive'>
        <AlertDescription className='flex items-center justify-between gap-4'>
          <span>Could not load tasks. {loadError}</span>
          <Button variant='outline' size='sm' onClick={() => void load()}>
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (loadStatus !== 'ready') {
    return (
      <div className='flex flex-col items-start gap-4 md:flex-row' aria-busy='true'>
        <span className='sr-only'>Loading tasks...</span>
        {COLUMN_ORDER.map((key) => (
          <Skeleton key={key} className='h-72 w-full md:w-[320px]' />
        ))}
      </div>
    );
  }

  return (
    <div ref={containerRef}>
      {actionError && (
        <Alert variant='destructive' role='alert' className='mb-4'>
          <AlertDescription className='flex items-center justify-between gap-4'>
            <span>{actionError}</span>
            <Button variant='outline' size='sm' onClick={clearActionError}>
              Dismiss
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <Kanban
        value={columns}
        onValueChange={(next) => setColumns(next as Columns)}
        getItemValue={(item) => item.id}
        autoScroll={false}
        onDragStart={() => {
          dragStartRef.current = useTaskStore.getState().columns;
        }}
        onDragEnd={() => {
          const snapshot = dragStartRef.current;
          dragStartRef.current = null;
          if (snapshot) void commitMove(snapshot);
        }}
      >
        <div className='w-full overflow-x-auto rounded-md pb-4'>
          <KanbanBoardPrimitive className='flex flex-col items-start gap-4 md:flex-row'>
            {COLUMN_ORDER.map((columnValue) => (
              <TaskColumn
                key={columnValue}
                value={columnValue}
                tasks={columns[columnValue]}
              />
            ))}
          </KanbanBoardPrimitive>
        </div>
        <KanbanOverlay>
          {({ value, variant }) => {
            if (variant === 'column') {
              const tasks = columns[value as keyof Columns] ?? [];
              return <TaskColumn value={value} tasks={tasks} />;
            }

            const task = Object.values(columns)
              .flat()
              .find((task) => task.id === value);

            if (!task) return null;
            return <TaskCard task={task} />;
          }}
        </KanbanOverlay>
      </Kanban>
    </div>
  );
}
