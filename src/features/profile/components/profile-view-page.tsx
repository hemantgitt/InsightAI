import { UserProfile } from '@clerk/nextjs';

export default function ProfileViewPage() {
  return (
    <div className='flex w-full flex-col p-4'>
      {/* Clerk has no option to remove its Security tab, so it is hidden here; the page
          route sends its URL back to the profile. */}
      <UserProfile appearance={{ elements: { navbarButton__security: { display: 'none' } } }} />
    </div>
  );
}
