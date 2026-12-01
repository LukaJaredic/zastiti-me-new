import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';

import type { Block } from '@/content/article';

/**
 * A long text in the reading column (38rem): paragraphs, subheadings and
 * lists, in the order the content gives them. The first paragraph is the
 * lead, in the primary colour; the rest are secondary, as in the design.
 */
export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <VStack gap={6} style={{ maxWidth: '38rem' }}>
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'p':
            return (
              <Text key={i} as="p" color={i === 0 ? 'primary' : 'secondary'}>
                {block.text}
              </Text>
            );
          case 'h2':
            return (
              <VStack key={i} paddingBlockStart={2}>
                <Heading level={2}>{block.text}</Heading>
              </VStack>
            );
          case 'ul':
            return (
              <VStack
                key={i}
                as="ul"
                gap={2}
                style={{ paddingInlineStart: 'var(--spacing-5)', listStyle: 'disc' }}
              >
                {block.items.map((item) => (
                  <VStack as="li" key={item} style={{ display: 'list-item' }}>
                    <Text color="secondary">{item}</Text>
                  </VStack>
                ))}
              </VStack>
            );
        }
      })}
    </VStack>
  );
}
