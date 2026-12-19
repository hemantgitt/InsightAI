'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import type { Overview } from '../api/data';
import { PriorityDonut } from './widgets';

/** Tasks by priority as a donut chart with a legend. */
export function PieGraph({ priorities }: { priorities: Overview['priorities'] }) {
  return (
    <Card className='h-full'>
      <CardHeader>
        <CardTitle>Priority</CardTitle>
        <CardDescription>Tasks by priority</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-1 flex-col justify-center'>
        <PriorityDonut priorities={priorities} className='max-w-36' />
      </CardContent>
    </Card>
  );
}
