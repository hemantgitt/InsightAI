'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { Icons } from '@/components/icons';
import type { Overview } from '../api/data';
import { ActivityFeed, AssigneeBars, GoalRing, IconChip, RoleBars, Sparkline } from './widgets';

// The overview tiles that render straight away. The four streamed ones (tasks created, tasks
// by status, priorities, recent members) live in area-graph, bar-graph, pie-graph and
// recent-sales.

export function KpiTile({
  icon,
  label,
  value,
  hint,
  spark,
  bars,
  className
}: {
  // A name, not the component: a Server Component can't pass a function to this one.
  icon: 'product' | 'teams' | 'badgeCheck';
  label: string;
  value: number;
  hint: string;
  spark: number[];
  /** Bars fill the tile under the number instead of a small sparkline beside it */
  bars?: boolean;
  className?: string;
}) {
  return (
    <Card className={cn('justify-between', className)}>
      <CardHeader>
        <CardDescription className='flex items-center gap-2'>
          <IconChip icon={Icons[icon]} className='size-7' />
          {label}
        </CardDescription>
      </CardHeader>
      {bars ? (
        <CardContent className='flex flex-1 flex-col gap-3'>
          <div className='flex items-baseline gap-2'>
            <span className='text-2xl font-semibold tracking-tight tabular-nums'>{value}</span>
            <span className='text-muted-foreground text-xs'>{hint}</span>
          </div>
          <Sparkline data={spark} type='bar' className='h-auto min-h-16 flex-1' />
        </CardContent>
      ) : (
        <CardContent className='flex items-end justify-between gap-4'>
          <div className='flex flex-col'>
            <span className='text-2xl font-semibold tracking-tight tabular-nums'>{value}</span>
            <span className='text-muted-foreground text-xs'>{hint}</span>
          </div>
          <Sparkline data={spark} className='h-10 w-24' />
        </CardContent>
      )}
    </Card>
  );
}

export function GoalTile({ done, total }: { done: number; total: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Completion</CardTitle>
        <CardDescription>Tasks done</CardDescription>
      </CardHeader>
      <CardContent className='flex items-center gap-4'>
        <GoalRing value={total ? Math.round((done / total) * 100) : 0} className='max-w-24' />
        <p className='text-muted-foreground text-sm'>
          <span className='text-foreground font-medium'>{done}</span> of {total} tasks done.
        </p>
      </CardContent>
    </Card>
  );
}

export function AssigneesTile({
  assignees,
  className
}: {
  assignees: Overview['assignees'];
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Tasks by assignee</CardTitle>
        <CardDescription>Top 5</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-1 flex-col justify-center'>
        <AssigneeBars assignees={assignees} />
      </CardContent>
    </Card>
  );
}

export function ActivityTile({ tasks }: { tasks: Overview['recentTasks'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity</CardTitle>
        <CardDescription>Latest tasks added</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-1 flex-col justify-center'>
        <ActivityFeed tasks={tasks} />
      </CardContent>
    </Card>
  );
}

export function RolesTile({ roles }: { roles: Overview['roles'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team by role</CardTitle>
        <CardDescription>All members</CardDescription>
      </CardHeader>
      <CardContent>
        <RoleBars roles={roles} />
      </CardContent>
    </Card>
  );
}
