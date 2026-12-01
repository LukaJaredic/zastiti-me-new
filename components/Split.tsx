import { VStack } from '@astryxdesign/core/VStack';
import type { ReactNode } from 'react';

/**
 * The two halves of a split row (Section variants `split`, `split-lead`
 * and `split-lead-hero` in the zastiti theme). The text always comes
 * first in the markup and sits on the left; the variant decides the ratio
 * (5:7, or 7:5 where the text leads), and on phones they stack in markup
 * order. `split-lead-hero-flip` puts the picture on the left on desktop
 * (5:7, the kids' door); the markup and the smaller screens stay the same.
 *
 * Both halves start at the top of the row unless `centred`.
 */
export function SplitText({
  centred = false,
  sticky = false,
  children,
}: {
  centred?: boolean;
  /**
   * Stays in view under the header while a taller half scrolls past (the
   * report form). Desktop only, where the halves sit side by side: the
   * switch is `--sticky-on-desktop` in app/globals.css.
   */
  sticky?: boolean;
  children: ReactNode;
}) {
  return (
    <VStack
      gap={4}
      style={{
        gridArea: 'text',
        alignSelf: centred ? 'center' : sticky ? 'start' : undefined,
        ...(sticky && {
          position: 'var(--sticky-on-desktop)' as 'sticky',
          top: 'var(--sticky-under-header)',
        }),
      }}
    >
      {children}
    </VStack>
  );
}

export function SplitArt({
  centred = false,
  children,
}: {
  centred?: boolean;
  children: ReactNode;
}) {
  return (
    <VStack style={{ gridArea: 'art', alignSelf: centred ? 'center' : undefined }}>
      {children}
    </VStack>
  );
}

/**
 * A full-width strip under both halves of a split row, such as a note under
 * the row's list. It spans every column on a row of its own, so it works
 * the same side by side and stacked.
 */
export function SplitBelow({ children }: { children: ReactNode }) {
  return <VStack style={{ gridColumn: '1 / -1' }}>{children}</VStack>;
}
