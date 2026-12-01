'use client';

import { Card } from '@astryxdesign/core/Card';
import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible';
import { Text } from '@astryxdesign/core/Text';
import type { ReactNode } from 'react';

/**
 * Questions and answers on one white sheet, one answer open at a time, the
 * first open to begin with. A question is body text in semibold, not a
 * heading: ten headings in a row would all read as equally important.
 * The sheet has no padding: the theme gives each row the sheet's margin, so
 * the hairlines between questions run from edge to edge. Each question
 * carries its id, which is where the search opens it (lib/searchIndex.ts).
 */
export function Questions({
  items,
}: {
  items: { id: string; question: string; answer: ReactNode }[];
}) {
  return (
    <Card variant="sheet-rows" padding={0}>
      <CollapsibleGroup type="single" hasDividers density="spacious" defaultValue={items[0]?.id}>
        {items.map((item) => (
          <Collapsible
            key={item.id}
            value={item.id}
            trigger={
              <Text id={item.id} weight="semibold">
                {item.question}
              </Text>
            }
          >
            {item.answer}
          </Collapsible>
        ))}
      </CollapsibleGroup>
    </Card>
  );
}
