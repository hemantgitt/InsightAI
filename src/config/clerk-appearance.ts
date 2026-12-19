import type { ClerkProvider } from '@clerk/nextjs';
import type React from 'react';

// Clerk's official shadcn theme (`shadcn` from @clerk/ui/themes), inlined so the
// starter doesn't need the whole @clerk/ui package for one object. Clerk's
// `colorInput` is the input *background*, while shadcn's --input is a border
// colour, so inputs get shadcn's own fill via `elements.input` instead.
export const clerkAppearance = {
  // Hides the orange "Development mode" label. The app still runs on development keys.
  options: { unsafe_disableDevelopmentModeWarnings: true },
  cssLayerName: 'components',
  variables: {
    colorBackground: 'var(--card)',
    colorDanger: 'var(--destructive)',
    colorForeground: 'var(--card-foreground)',
    colorInput: 'var(--input)',
    colorInputForeground: 'var(--card-foreground)',
    colorModalBackdrop: 'color-mix(in srgb, black, transparent 50%)',
    colorMuted: 'var(--muted)',
    colorMutedForeground: 'var(--muted-foreground)',
    colorNeutral: 'var(--foreground)',
    colorPrimary: 'var(--primary)',
    colorPrimaryForeground: 'var(--primary-foreground)',
    colorRing: 'color-mix(in srgb, var(--ring), transparent 50%)',
    fontFamily: 'var(--font-sans)',
    fontWeight: { normal: 400, medium: 500, semibold: 600, bold: 600 }
  },
  elements: {
    input: 'bg-transparent dark:bg-input/30',
    cardBox: 'shadow-sm border data-[elevation=flush]:shadow-none data-[elevation=flush]:border-0',
    popoverBox: 'shadow-sm border',
    button: { '&[data-variant="solid"]::after': { display: 'none' } }
  }
} satisfies NonNullable<React.ComponentProps<typeof ClerkProvider>['appearance']>;
