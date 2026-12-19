import { auth } from '@clerk/nextjs/server';
import { getOverview } from '@/features/overview/api/data';
import { RecentSales } from '@/features/overview/components/recent-sales';

export default async function Sales() {
  await auth.protect();

  const overview = await getOverview();
  return <RecentSales members={overview.recentMembers} />;
}
