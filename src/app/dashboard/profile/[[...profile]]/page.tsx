import { auth } from '@clerk/nextjs/server';
import ProfileViewPage from '@/features/profile/components/profile-view-page';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Dashboard : Profile'
};

export default async function Page({ params }: { params: Promise<{ profile?: string[] }> }) {
  await auth.protect();

  const { profile } = await params;
  if (profile?.[0] === 'security') redirect('/dashboard/profile');

  return <ProfileViewPage />;
}
