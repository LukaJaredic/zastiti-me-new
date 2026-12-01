import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowUpRightIcon, BookOpenTextIcon } from '@phosphor-icons/react/dist/ssr';
import Image from 'next/image';
import type { ReactNode } from 'react';

export type PublicationRow = {
  slug: string;
  title: string;
  /** "Author · publisher, year", or the publisher alone */
  byline: string;
  description?: string;
  cover?: { src: string; width: number; height: number };
  file?: string;
};

/** A cover's size in the row: 72 by 102, a book's proportions. */
const coverSize = {
  width: 'calc(18 * var(--spacing-1))',
  height: 'calc(25.5 * var(--spacing-1))',
  flex: 'none',
  borderRadius: 'var(--radius-inner)',
} as const;

/**
 * The cover, or a plain paper slip with a book where there is no cover
 * file. A landscape cover would lose its title to a book-shaped crop, so it
 * sits whole on the slip instead. Either way it is decoration: the title
 * beside it says the same.
 */
function Cover({ cover }: { cover?: PublicationRow['cover'] }) {
  if (cover && cover.width > cover.height) {
    return (
      <VStack
        aria-hidden
        vAlign="center"
        style={{
          ...coverSize,
          backgroundColor: 'var(--color-background-muted)',
          overflow: 'hidden',
        }}
      >
        <Image
          src={cover.src}
          alt=""
          width={cover.width}
          height={cover.height}
          sizes="72px"
          style={{ width: '100%', height: 'auto', boxShadow: 'var(--shadow-low)' }}
        />
      </VStack>
    );
  }
  if (cover) {
    return (
      <Image
        src={cover.src}
        alt=""
        width={cover.width}
        height={cover.height}
        sizes="72px"
        style={{ ...coverSize, objectFit: 'cover', boxShadow: 'var(--shadow-low)' }}
      />
    );
  }
  return (
    <VStack
      aria-hidden
      hAlign="center"
      vAlign="center"
      style={{
        ...coverSize,
        backgroundColor: 'var(--color-background-muted)',
        color: 'var(--color-icon-secondary)',
      }}
    >
      <BookOpenTextIcon size="1.75em" />
    </VStack>
  );
}

function RowBody({ item, action }: { item: PublicationRow; action?: ReactNode }) {
  return (
    <HStack gap={5} vAlign="start" width="100%">
      <Cover cover={item.cover} />
      {/* The action sits beside the text while there's room (at least 12rem
          of text), and wraps under it on a narrow row. */}
      <HStack gap={3} wrap="wrap" vAlign="start" style={{ flex: '1 1 auto', minWidth: 0 }}>
        <VStack gap={1} style={{ flex: '1 1 12rem', minWidth: 0 }}>
          <Text type="large" weight="semibold" style={{ color: 'inherit' }}>
            {item.title}
          </Text>
          <Text type="supporting">{item.byline}</Text>
          {item.description && (
            <VStack paddingBlockStart={1}>
              <Text color="secondary" as="p">
                {item.description}
              </Text>
            </VStack>
          )}
        </VStack>
        {action}
      </HStack>
    </HStack>
  );
}

/**
 * The library's publications on one sheet, one row each, split by
 * hairlines: the cover, the title, who wrote and published it, and what it
 * is about. A publication with a file opens it in a new tab ("Čitaj" and
 * an arrow that says it leaves the page); one without is a plain row until
 * its file arrives.
 */
export function PublicationList({
  items,
  readLabel,
}: {
  items: PublicationRow[];
  readLabel: string;
}) {
  return (
    <Card variant="sheet-rows" padding={0}>
      <VStack as="ul" style={{ margin: '-1px 0 0 0' }}>
        {items.map((item) => (
          <VStack as="li" key={item.slug} id={item.slug}>
            {item.file ? (
              <ClickableCard
                variant="cell"
                href={item.file}
                target="_blank"
                label={`${readLabel}: ${item.title}`}
                padding={5}
              >
                <RowBody
                  item={item}
                  action={
                    <HStack
                      gap={2}
                      vAlign="center"
                      style={{ flex: 'none', color: 'var(--color-text-accent)' }}
                    >
                      <Text weight="semibold" style={{ color: 'inherit' }}>
                        {readLabel}
                      </Text>
                      <ArrowUpRightIcon aria-hidden size="1.25em" />
                    </HStack>
                  }
                />
              </ClickableCard>
            ) : (
              <HStack padding={5} style={{ boxShadow: 'inset 0 1px 0 var(--color-border)' }}>
                <RowBody item={item} />
              </HStack>
            )}
          </VStack>
        ))}
      </VStack>
    </Card>
  );
}
