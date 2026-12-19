import { auth } from '@clerk/nextjs/server';
import { getOverview } from '@/features/overview/api/data';
import { AreaGraph } from '@/features/overview/components/area-graph';

export default async function AreaStats() {
  await auth.protect();

  const overview = await getOverview();
  return <AreaGraph created={overview.created} />;
}
