import { auth } from '@clerk/nextjs/server';
import PageContainer from '@/components/layout/page-container';
import {
  ActivityTile,
  AssigneesTile,
  GoalTile,
  KpiTile,
  RolesTile
} from '@/features/overview/components/overview-tiles';
import { getOverview } from '@/features/overview/api/data';
import React from 'react';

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
  const overview = await getOverview();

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
          <KpiTile
            icon='product'
            label='Total tasks'
            value={overview.totalTasks}
            hint={`${overview.overdueTasks} overdue`}
            spark={overview.taskSpark}
          />
          <KpiTile
            icon='teams'
            label='Team members'
            value={overview.teamSize}
            hint={`${overview.activeMembers} active`}
            spark={overview.teamSpark}
          />
          <GoalTile done={overview.doneTasks} total={overview.totalTasks} />
          <KpiTile
            icon='badgeCheck'
            label='Completed tasks'
            value={overview.doneTasks}
            hint={`${overview.inProgressTasks} in progress`}
            spark={overview.doneSpark}
            bars
          />

          <AssigneesTile assignees={overview.assignees} className='md:col-span-2' />
          <div>{pie_stats}</div>
          <div>{sales}</div>

          <div className='md:col-span-2'>{bar_stats}</div>
          <ActivityTile tasks={overview.recentTasks} />
          <RolesTile roles={overview.roles} />
        </div>
      </div>
    </PageContainer>
  );
}
