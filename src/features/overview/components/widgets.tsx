'use client';

import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  XAxis
} from 'recharts';

import { Icons } from '@/components/icons';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

import type { Overview, Point, Range } from '../api/data';

export type { Range };

// ---------- chart settings ----------

const priorityConfig = {
  tasks: { label: 'Tasks' },
  high: { label: 'High', color: 'var(--chart-1)' },
  medium: { label: 'Medium', color: 'var(--chart-2)' },
  low: { label: 'Low', color: 'var(--chart-3)' }
} satisfies ChartConfig;

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

function Empty() {
  return <p className='text-muted-foreground text-sm'>No data yet</p>;
}

// ---------- small pieces ----------

export function Delta({ value, className }: { value: number; className?: string }) {
  const up = value >= 0;
  return (
    <Badge
      variant='outline'
      className={cn('gap-1 tabular-nums', !up && 'text-destructive', className)}
    >
      {up ? <Icons.trendingUp /> : <Icons.trendingDown />}
      {up ? '+' : ''}
      {value}%
    </Badge>
  );
}

export function IconChip({
  icon: Icon,
  className
}: {
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg',
        className
      )}
    >
      <Icon className='size-4' />
    </span>
  );
}

const sparkConfig = { v: { label: 'Value', color: 'var(--chart-1)' } } satisfies ChartConfig;

export function Sparkline({
  data,
  type = 'area',
  className
}: {
  data: number[];
  type?: 'area' | 'bar';
  className?: string;
}) {
  const points = data.map((v, i) => ({ i, v }));
  const id = `spark-${data.join('-').slice(0, 24)}`;
  return (
    <ChartContainer config={sparkConfig} className={cn('aspect-auto h-10 w-full', className)}>
      {type === 'bar' ? (
        // Past periods faded, the current one in full colour: two series on one stack,
        // each zero where the other has the value
        <BarChart
          data={points.map(({ i, v }) => ({
            i,
            past: i < points.length - 1 ? v : 0,
            now: i === points.length - 1 ? v : 0
          }))}
          margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
        >
          <Bar dataKey='past' stackId='v' fill='var(--color-v)' fillOpacity={0.35} radius={2} />
          <Bar dataKey='now' stackId='v' fill='var(--color-v)' radius={2} />
        </BarChart>
      ) : (
        <AreaChart data={points} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={id} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0%' stopColor='var(--color-v)' stopOpacity={0.35} />
              <stop offset='100%' stopColor='var(--color-v)' stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            dataKey='v'
            type='monotone'
            stroke='var(--color-v)'
            strokeWidth={2}
            fill={`url(#${id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      )}
    </ChartContainer>
  );
}

const revenueConfig = {
  tasks: { label: 'Tasks', color: 'var(--chart-1)' }
} satisfies ChartConfig;

export function RangeToggle({
  value,
  onChange,
  className
}: {
  value: Range;
  onChange: (range: Range) => void;
  className?: string;
}) {
  return (
    <ToggleGroup
      variant='outline'
      size='sm'
      spacing={0}
      value={[value]}
      onValueChange={(next) => next[0] && onChange(next[0] as Range)}
      className={className}
    >
      <ToggleGroupItem value='7d'>7D</ToggleGroupItem>
      <ToggleGroupItem value='30d'>30D</ToggleGroupItem>
      <ToggleGroupItem value='12m'>12M</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function RevenueChart({
  data,
  className,
  axis = true
}: {
  data: Point[];
  className?: string;
  axis?: boolean;
}) {
  return (
    <ChartContainer config={revenueConfig} className={cn('aspect-auto w-full', className)}>
      <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
        <defs>
          <linearGradient id='lab-revenue' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stopColor='var(--color-tasks)' stopOpacity={0.4} />
            <stop offset='100%' stopColor='var(--color-tasks)' stopOpacity={0} />
          </linearGradient>
        </defs>
        {axis && <CartesianGrid vertical={false} strokeDasharray='3 3' />}
        {axis && (
          <XAxis dataKey='label' tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
        )}
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator='line' />} />
        <Area
          dataKey='tasks'
          type='monotone'
          stroke='var(--color-tasks)'
          strokeWidth={2}
          fill='url(#lab-revenue)'
        />
      </AreaChart>
    </ChartContainer>
  );
}

/** Revenue headline + range toggle + chart, sharing one range state. */
export function RevenuePanel({
  created,
  chartClassName,
  size = 'default',
  axis = true
}: {
  created: Record<Range, Point[]>;
  chartClassName?: string;
  size?: 'default' | 'hero';
  axis?: boolean;
}) {
  const [range, setRange] = useState<Range>('12m');
  const total = created[range].reduce((sum, point) => sum + point.tasks, 0);
  return (
    <div className='flex flex-1 flex-col gap-4'>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div className='flex flex-col gap-1'>
          <span className='text-muted-foreground text-sm'>Tasks created</span>
          <div className='flex flex-wrap items-center gap-2'>
            <span
              className={cn(
                'font-semibold tracking-tight tabular-nums',
                size === 'hero' ? 'text-4xl md:text-5xl' : 'text-3xl'
              )}
            >
              {total}
            </span>
          </div>
        </div>
        <RangeToggle value={range} onChange={setRange} />
      </div>
      <RevenueChart data={created[range]} className={chartClassName} axis={axis} />
    </div>
  );
}

export function GoalRing({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn('relative mx-auto aspect-square w-full max-w-40', className)}>
      <ChartContainer
        config={{ goal: { label: 'Goal', color: 'var(--chart-1)' } }}
        className='aspect-square w-full'
      >
        <RadialBarChart
          data={[{ goal: value, fill: 'var(--color-goal)' }]}
          innerRadius='78%'
          outerRadius='100%'
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis type='number' domain={[0, 100]} tick={false} />
          <RadialBar dataKey='goal' background={{ fill: 'var(--muted)' }} cornerRadius={99} />
        </RadialBarChart>
      </ChartContainer>
      <div className='absolute inset-0 flex flex-col items-center justify-center'>
        <span className='text-2xl font-semibold tabular-nums'>{value}%</span>
        <span className='text-muted-foreground text-xs'>of target</span>
      </div>
    </div>
  );
}

export function AssigneeBars({ assignees }: { assignees: Overview['assignees'] }) {
  if (assignees.length === 0) return <Empty />;
  const total = assignees.reduce((sum, [, tasks]) => sum + tasks, 0);
  return (
    <ul className='flex flex-col gap-3'>
      {assignees.map(([name, tasks]) => (
        <li key={name} className='flex flex-col gap-1.5'>
          <div className='flex items-center justify-between text-sm'>
            <span>{name}</span>
            <span className='text-muted-foreground tabular-nums'>
              {tasks} · {Math.round((tasks / total) * 100)}%
            </span>
          </div>
          <div className='bg-muted h-1.5 overflow-hidden rounded-full'>
            <div
              className='bg-chart-1 h-full rounded-full'
              style={{ width: `${(tasks / assignees[0][1]) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function PriorityDonut({
  priorities,
  className
}: {
  priorities: Overview['priorities'];
  className?: string;
}) {
  const total = priorities.reduce((sum, p) => sum + p.tasks, 0);
  const data = priorities.map((p) => ({ ...p, fill: `var(--color-${p.priority})` }));
  return (
    <div className='flex flex-col gap-4'>
      <div className={cn('relative mx-auto aspect-square w-full max-w-44', className)}>
        <ChartContainer config={priorityConfig} className='aspect-square w-full'>
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent nameKey='priority' hideLabel />} />
            <Pie
              data={data}
              dataKey='tasks'
              nameKey='priority'
              innerRadius='68%'
              outerRadius='100%'
              paddingAngle={3}
              cornerRadius={6}
              stroke='none'
            />
          </PieChart>
        </ChartContainer>
        <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
          <span className='text-xl font-semibold tabular-nums'>{total}</span>
          <span className='text-muted-foreground text-xs'>tasks</span>
        </div>
      </div>
      <ul className='grid grid-cols-3 gap-2 text-xs'>
        {priorities.map((p) => (
          <li key={p.priority} className='flex flex-col items-center gap-0.5'>
            <span className='flex items-center gap-1.5 capitalize'>
              <span
                className='size-2 rounded-full'
                style={{ background: priorityConfig[p.priority].color }}
              />
              {p.priority}
            </span>
            <span className='text-muted-foreground tabular-nums'>{p.tasks}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StatusBars({
  data,
  className
}: {
  data: Overview['statusByPriority'];
  className?: string;
}) {
  return (
    <ChartContainer config={priorityConfig} className={cn('aspect-auto w-full', className)}>
      <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray='3 3' />
        <XAxis dataKey='status' tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator='dashed' />} />
        <Bar dataKey='low' stackId='a' fill='var(--color-low)' />
        <Bar dataKey='medium' stackId='a' fill='var(--color-medium)' />
        <Bar dataKey='high' stackId='a' fill='var(--color-high)' />
      </BarChart>
    </ChartContainer>
  );
}

export function MemberList({ members }: { members: Overview['recentMembers'] }) {
  if (members.length === 0) return <Empty />;
  return (
    <ul className='flex flex-col gap-4'>
      {members.map((m) => (
        <li key={m.id} className='flex items-center gap-3'>
          <Avatar className='size-9'>
            <AvatarFallback className='text-xs'>{initials(m.name)}</AvatarFallback>
          </Avatar>
          <div className='flex min-w-0 flex-1 flex-col'>
            <span className='truncate text-sm font-medium'>{m.name}</span>
            <span className='text-muted-foreground truncate text-xs'>{m.email}</span>
          </div>
          <span className='text-sm font-medium capitalize'>{m.role}</span>
        </li>
      ))}
    </ul>
  );
}

export function ActivityFeed({ tasks }: { tasks: Overview['recentTasks'] }) {
  if (tasks.length === 0) return <Empty />;
  return (
    <ul className='flex flex-col gap-3.5'>
      {tasks.map((task) => (
        <li key={task.id} className='flex items-center gap-3'>
          <IconChip icon={Icons.badgeCheck} className='bg-muted text-foreground size-7' />
          <span className='min-w-0 flex-1 truncate text-sm'>{task.title}</span>
          <span className='text-muted-foreground shrink-0 text-xs'>{task.date}</span>
        </li>
      ))}
    </ul>
  );
}

export function RoleBars({ roles }: { roles: Overview['roles'] }) {
  if (roles.length === 0) return <Empty />;
  return (
    <ul className='flex flex-col gap-3'>
      {roles.map(([role, people], i) => (
        <li key={role} className='flex items-center gap-3'>
          <span className='text-muted-foreground w-4 text-xs tabular-nums'>{i + 1}</span>
          <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
            <div className='flex items-center justify-between gap-2 text-sm'>
              <span className='truncate capitalize'>{role}</span>
              <span className='text-muted-foreground tabular-nums'>{people}</span>
            </div>
            <div className='bg-muted h-1.5 overflow-hidden rounded-full'>
              <div
                className='bg-chart-2 h-full rounded-full'
                style={{ width: `${(people / roles[0][1]) * 100}%` }}
              />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
