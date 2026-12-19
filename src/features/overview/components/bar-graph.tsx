'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import type { Overview } from '../api/data';
import { StatusBars } from './widgets';

/** Tasks per column, stacked by priority. */
export function BarGraph({ data }: { data: Overview['statusByPriority'] }) {
  return (
    <Card className='h-full'>
      <CardHeader>
        <CardTitle>Tasks by status</CardTitle>
        <CardDescription>Split by priority</CardDescription>
      </CardHeader>
      <CardContent>
        <StatusBars data={data} className='h-44' />
      </CardContent>
    </Card>
  );
}
