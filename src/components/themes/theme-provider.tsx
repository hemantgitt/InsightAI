'use client';

import { ThemeProvider as NextThemesProvider, ThemeProviderProps } from 'next-themes';

export default function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  // next-themes renders an inline script. It only needs to run from the server HTML; marking
  // the client copy as data stops React 19's "script tag while rendering" error.
  const scriptProps = typeof window === 'undefined' ? undefined : { type: 'application/json' };

  return (
    <NextThemesProvider scriptProps={scriptProps} {...props}>
      {children}
    </NextThemesProvider>
  );
}
