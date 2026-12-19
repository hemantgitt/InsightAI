import type { InfobarContent } from '@/components/ui/infobar';

export const usersInfoContent: InfobarContent = {
  title: 'Team members',
  sections: [
    {
      title: 'What you can do',
      description:
        'Search by name or email, filter by role, add a member, and use the menu on each row to change role or status, or remove them.',
      links: []
    },
    {
      title: 'Member status',
      description:
        'Invited: added but not yet active. Active: currently on the team. Inactive: no longer working on it.',
      links: []
    }
  ]
};
