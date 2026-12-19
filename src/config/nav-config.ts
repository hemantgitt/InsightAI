import { NavGroup } from '@/types';

/**
 * Navigation configuration, used by both the sidebar and the Cmd+K bar.
 * Items are organized into groups, each rendered with a SidebarGroupLabel.
 */
export const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      {
        title: 'Dashboard',
        url: '/dashboard/overview',
        icon: 'dashboard',
        isActive: false,
        shortcut: ['d', 'd'],
        items: []
      },
      // {
      //   title: 'Analytics',
      //   url: '/dashboard/product',
      //   icon: 'product',
      //   shortcut: ['p', 'p'],
      //   isActive: false,
      //   items: []
      // },
      {
        title: 'Users',
        url: '/dashboard/users',
        icon: 'teams',
        shortcut: ['u', 'u'],
        isActive: false,
        items: []
      },
      {
        title: 'Kanban',
        url: '/dashboard/kanban',
        icon: 'kanban',
        shortcut: ['k', 'k'],
        isActive: false,
        items: []
      },
      {
        title: 'Chat',
        url: '/dashboard/chat',
        icon: 'chat',
        shortcut: ['c', 'c'],
        isActive: false,
        items: []
      },
      {
        title: 'Assistant',
        url: '/dashboard/ai-chat',
        icon: 'sparkles',
        shortcut: ['a', 'i'],
        isActive: false,
        items: []
      }
    ]
  },
  // {
  //   label: 'Elements',
  //   items: [
  //     {
  //       title: 'Forms',
  //       url: '#',
  //       icon: 'forms',
  //       isActive: true,
  //       items: [
  //         {
  //           title: 'Basic Form',
  //           url: '/dashboard/forms/basic',
  //           icon: 'forms',
  //           shortcut: ['f', 'f']
  //         },
  //         {
  //           title: 'Multi-Step Form',
  //           url: '/dashboard/forms/multi-step',
  //           icon: 'forms'
  //         },
  //         {
  //           title: 'Sheet & Dialog',
  //           url: '/dashboard/forms/sheet-form',
  //           icon: 'forms'
  //         },
  //         {
  //           title: 'Advanced Patterns',
  //           url: '/dashboard/forms/advanced',
  //           icon: 'forms'
  //         }
  //       ]
  //     },
  //     {
  //       title: 'React Query',
  //       url: '/dashboard/react-query',
  //       icon: 'code',
  //       isActive: false,
  //       items: []
  //     },
  //     {
  //       title: 'Icons',
  //       url: '/dashboard/elements/icons',
  //       icon: 'palette',
  //       isActive: false,
  //       items: []
  //     },
  //     {
  //       title: 'Error & Empty States',
  //       url: '/dashboard/elements/states',
  //       icon: 'warning',
  //       isActive: false,
  //       items: []
  //     }
  //   ]
  // },
  {
    label: '',
    items: [
      // {
      //   title: 'Pro',
      //   url: '#',
      //   icon: 'pro',
      //   isActive: false,
      //   items: [
      //     {
      //       title: 'Exclusive',
      //       url: '/dashboard/exclusive',
      //       icon: 'exclusive',
      //       shortcut: ['e', 'e']
      //     }
      //   ]
      // },
      {
        title: 'Account',
        url: '#',
        icon: 'account',
        isActive: true,
        items: [
          {
            title: 'Profile',
            url: '/dashboard/profile',
            icon: 'profile',
            shortcut: ['m', 'm']
          }
          // {
          //   title: 'Billing',
          //   url: '/dashboard/billing',
          //   icon: 'billing',
          //   shortcut: ['b', 'b'],
          //   access: { requireOrg: true }
          // },
          // {
          //   title: 'Login',
          //   shortcut: ['l', 'l'],
          //   url: '/',
          //   icon: 'login'
          // }
        ]
      }
    ]
  }
];
