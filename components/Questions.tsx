'use client';

import type {ReactNode} from 'react';
import {Card} from '@astryxdesign/core/Card';
import {Collapsible, CollapsibleGroup} from '@astryxdesign/core/Collapsible';
import {Text} from '@astryxdesign/core/Text';

/**
 * Questions and answers on one white sheet, one answer open at a time, the
 * first open to begin with. A question is body text in semibold, not a
 * heading: ten headings in a row would all read as equally important.
 */
export function Questions({items}: {items: {id: string; question: string; answer: ReactNode}[]}) {
  return (
    <Card variant="logo-wall" padding={2}>
      <CollapsibleGroup type="single" hasDividers density="spacious" defaultValue={items[0]?.id}>
        {items.map((item) => (
          <Collapsible
            key={item.id}
            value={item.id}
            trigger={<Text weight="semibold">{item.question}</Text>}
          >
            {item.answer}
          </Collapsible>
        ))}
      </CollapsibleGroup>
    </Card>
  );
}
