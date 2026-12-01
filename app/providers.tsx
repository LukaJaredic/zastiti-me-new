'use client';

import { LinkProvider } from '@astryxdesign/core/Link';
import { Theme } from '@astryxdesign/core/theme';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { ColorModeProvider } from '@/components/ColorMode';
import { defaultThemeSlug, themes } from '@/src/astryx-themes';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ColorModeProvider>
      {(mode) => (
        <Theme theme={themes[defaultThemeSlug]} mode={mode}>
          <LinkProvider component={Link}>{children}</LinkProvider>
        </Theme>
      )}
    </ColorModeProvider>
  );
}
