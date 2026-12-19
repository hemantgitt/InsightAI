'use client';

import { Icons } from '@/components/icons';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';

import Link from 'next/link';
import type { Overview } from '../api/data';
import { MemberList } from './widgets';

export function RecentSales({ members }: { members: Overview['recentMembers'] }) {
  return (
    <Card className='h-full'>
      <CardHeader>
        <CardTitle>Recent members</CardTitle>
        <CardDescription>Newest in your team</CardDescription>
        <CardAction>
          <Link
            href='/dashboard/users'
            className={buttonVariants({ variant: 'ghost', size: 'sm' })}
          >
            View all
            <Icons.arrowRight />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <MemberList members={members} />
      </CardContent>
    </Card>
  );
}
