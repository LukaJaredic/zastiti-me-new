import { HStack } from '@astryxdesign/core/HStack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import Image from 'next/image';
import type { ReactNode } from 'react';

export type IconItem = {
  /** A cut-paper icon in public/images/, 240px square. */
  icon: string;
  /** May be a link, in a list of phrases (items without a description). */
  title: ReactNode;
  description?: string;
  /** Short lines under a phrase, such as a phone number and an email. */
  details?: ReactNode[];
};

/**
 * One column of items, each a cut-paper icon beside its title and, when it
 * has one, a short description. Items with a description are small
 * sections (a heading); items without one are a plain list of phrases.
 * A phrase may carry short details under it, in the secondary colour.
 * The icon is decorative and comes after the text in the markup; `order`
 * draws it first.
 */
export function IconList({
  items,
  ordered = false,
}: {
  items: IconItem[];
  /** An `ol`, for items that read as steps or a ranking. */
  ordered?: boolean;
}) {
  return (
    <VStack as={ordered ? 'ol' : 'ul'} gap={6} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {items.map((item, i) => (
        <HStack as="li" key={i} gap={6} vAlign="center">
          {item.description ? (
            <VStack gap={1} style={{ minWidth: 0 }}>
              <Heading level={3}>{item.title}</Heading>
              <Text color="secondary" as="p">
                {item.description}
              </Text>
            </VStack>
          ) : (
            <VStack gap={1} style={{ minWidth: 0 }}>
              <Text weight="semibold" as="p">
                {item.title}
              </Text>
              {item.details?.map((line, j) => (
                <Text key={j} color="secondary" as="p">
                  {line}
                </Text>
              ))}
            </VStack>
          )}
          <Image
            src={item.icon}
            alt=""
            width={56}
            height={56}
            style={{ flex: 'none', order: -1 }}
          />
        </HStack>
      ))}
    </VStack>
  );
}
