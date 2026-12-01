import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import type { ReactNode } from 'react';

/**
 * A group of advice as an Astryx List, each point in the running text's
 * colour, with a disc marker: the parents' advice and the kids' tips per
 * age. Flush, so the marker starts on the heading's line; each label is a
 * Text node, so it wraps instead of being cut to one line.
 */
export function AdviceList({ points }: { points: ReactNode[] }) {
  return (
    <List edge="flush" density="balanced" listStyle="disc">
      {points.map((point, i) => (
        <ListItem key={i} label={<Text color="secondary">{point}</Text>} />
      ))}
    </List>
  );
}
