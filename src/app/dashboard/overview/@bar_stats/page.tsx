import { auth } from '@clerk/nextjs/server';
import { getOverview } from '@/features/overview/api/data';
import { BarGraph } from '@/features/overview/components/bar-graph';

export default async function BarStats() {
  await auth.protect();

  const overview = await getOverview();
  return <BarGraph data={overview.statusByPriority} />;
}
