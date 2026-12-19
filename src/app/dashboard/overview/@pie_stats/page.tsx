import { auth } from '@clerk/nextjs/server';
import { getOverview } from '@/features/overview/api/data';
import { PieGraph } from '@/features/overview/components/pie-graph';

export default async function Stats() {
  await auth.protect();

  const overview = await getOverview();
  return <PieGraph priorities={overview.priorities} />;
}
