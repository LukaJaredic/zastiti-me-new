import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/ssr';

import { listGrid } from './listGrid';

/**
 * Where to report on each network: one sheet split into cells by hairlines
 * (laid out like the partners' logo wall, but on the card ground, so it
 * follows light and dark mode), each cell a link to that network's own
 * "report abuse" page. The arrow says the link leaves the site.
 */
export function ReportLinks({ links }: { links: { name: string; href: string }[] }) {
  return (
    <Card variant="sheet-rows" padding={0}>
      <VStack
        as="ul"
        style={{
          ...listGrid({
            minColumn: 'calc(40 * var(--spacing-1))',
            maxColumns: 3,
            columnGap: '0px',
          }),
          // The cells draw their hairlines on their top and left edges; the
          // outer ones fall outside the sheet and are clipped (theme).
          margin: '-1px 0 0 -1px',
        }}
      >
        {links.map((link) => (
          <VStack as="li" key={link.href}>
            <ClickableCard
              variant="cell"
              href={link.href}
              label={link.name}
              padding={5}
              target="_blank"
            >
              <HStack gap={4} vAlign="center" hAlign="between" width="100%">
                <Text weight="semibold" style={{ color: 'inherit' }}>
                  {link.name}
                </Text>
                <ArrowUpRightIcon
                  aria-hidden
                  size="1.25em"
                  style={{ flex: 'none', color: 'var(--color-icon-accent)' }}
                />
              </HStack>
            </ClickableCard>
          </VStack>
        ))}
      </VStack>
    </Card>
  );
}
