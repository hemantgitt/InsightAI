import { auth } from '@clerk/nextjs/server';
import PageContainer from '@/components/layout/page-container';
import {
  ActivityTile,
  AssigneesTile,
  GoalTile,
  KpiTile,
  RolesTile
} from '@/features/overview/components/overview-tiles';
import { getOverview, type Overview } from '@/features/overview/api/data';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import React, { Suspense } from 'react';

async function WithOverview({ children }: { children: (overview: Overview) => React.ReactNode }) {
  return children(await getOverview());
}

/** A tile that streams in once the data is ready, holding its grid place until then. */
function tile(render: (overview: Overview) => React.ReactNode, className?: string) {
  return (
    <Suspense fallback={<Skeleton className={cn('min-h-40 rounded-xl', className)} />}>
      <WithOverview>{render}</WithOverview>
    </Suspense>
  );
}

// Bento grid: 1 column on phones, 2 on tablets, 4 on desktop. The four slots (revenue,
// devices, sales, weekly visitors) stream in through parallel routes with their own
// skeletons; the other tiles render straight away. grid-flow-dense packs tiles around
// the 2x2 revenue tile.
export default async function OverViewLayout({
  sales,
  pie_stats,
  bar_stats,
  area_stats
}: {
  sales: React.ReactNode;
  pie_stats: React.ReactNode;
  bar_stats: React.ReactNode;
  area_stats: React.ReactNode;
}) {
  await auth.protect();

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col gap-4'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Welcome back</h2>
          <p className='text-muted-foreground text-sm'>
            Here&apos;s how your team&apos;s work is going.
          </p>
        </div>

        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-flow-dense lg:grid-cols-4'>
          <div className='md:col-span-2 lg:row-span-2'>{area_stats}</div>
          {tile((o) => (
            <KpiTile
              icon='product'
              label='Total tasks'
              value={o.totalTasks}
              hint={`${o.overdueTasks} overdue`}
              spark={o.taskSpark}
            />
          ))}
          {tile((o) => (
            <KpiTile
              icon='teams'
              label='Team members'
              value={o.teamSize}
              hint={`${o.activeMembers} active`}
              spark={o.teamSpark}
            />
          ))}
          {tile((o) => (
            <GoalTile done={o.doneTasks} total={o.totalTasks} />
          ))}
          {tile((o) => (
            <KpiTile
              icon='badgeCheck'
              label='Completed tasks'
              value={o.doneTasks}
              hint={`${o.inProgressTasks} in progress`}
              spark={o.doneSpark}
              bars
            />
          ))}

          {tile(
            (o) => (
              <AssigneesTile assignees={o.assignees} className='md:col-span-2' />
            ),
            'md:col-span-2'
          )}
          <div>{pie_stats}</div>
          <div>{sales}</div>

          <div className='md:col-span-2'>{bar_stats}</div>
          {tile((o) => (
            <ActivityTile tasks={o.recentTasks} />
          ))}
          {tile((o) => (
            <RolesTile roles={o.roles} />
          ))}
        </div>
      </div>
    </PageContainer>
  );
}
