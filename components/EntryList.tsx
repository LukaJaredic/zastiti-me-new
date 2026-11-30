import Image from 'next/image';
import {ArrowRightIcon, UsersThreeIcon} from '@phosphor-icons/react/dist/ssr';
import {Card} from '@astryxdesign/core/Card';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {HStack} from '@astryxdesign/core/HStack';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';

export type EntryRow = {
  slug: string;
  href: string;
  /** The line above the title: an activity's date, a guide's topic. */
  meta: string;
  title: string;
  summary: string;
  /** The word that marks a made-up entry ("Demo"), or nothing. */
  demoLabel?: string;
  /** The entry's picture; without one, a paper slip stands in. */
  image?: {src: string; width: number; height: number};
};

/** A row's picture: 16:9, 112 by 63. */
const thumbSize = {
  width: 'calc(28 * var(--spacing-1))',
  aspectRatio: '16 / 9',
  height: 'auto',
  flex: 'none',
  borderRadius: 'var(--radius-inner)',
} as const;

/**
 * The entry's picture, or a paper slip with people where there is none.
 * Either way decoration: the title beside it says what the entry is.
 */
function Thumb({image}: {image?: EntryImage}) {
  if (image) {
    return (
      <Image
        src={image.src}
        alt=""
        width={image.width}
        height={image.height}
        sizes="112px"
        style={{...thumbSize, objectFit: 'cover', boxShadow: 'var(--shadow-low)'}}
      />
    );
  }
  return (
    <VStack
      aria-hidden
      hAlign="center"
      vAlign="center"
      style={{
        ...thumbSize,
        backgroundColor: 'var(--color-background-muted)',
        color: 'var(--color-icon-secondary)',
      }}
    >
      <UsersThreeIcon size="1.5em" />
    </VStack>
  );
}

type EntryImage = NonNullable<EntryRow['image']>;

/**
 * Entries with pages of their own (activities, guides) on one sheet, one
 * row each, split by hairlines: a picture (or a paper slip, where the list
 * has pictures), a short line
 * (the date or the topic), the title and one sentence, and an arrow to the
 * entry's page. A demo entry says so in words before that line, not by
 * colour alone.
 */
export function EntryList({
  items,
  withPictures = false,
}: {
  items: EntryRow[];
  /** A picture column (activities); a row without a picture gets a slip. */
  withPictures?: boolean;
}) {
  return (
    <Card variant="sheet-rows" padding={0}>
      <VStack as="ul" style={{margin: '-1px 0 0 0'}}>
        {items.map((item) => (
          <VStack as="li" key={item.slug}>
            <ClickableCard variant="cell" href={item.href} label={item.title} padding={5}>
              <HStack gap={5} vAlign="center" width="100%">
                {/* The text sits beside the picture while there is room (at
                    least 12rem of it) and goes under it on a narrow row. */}
                <HStack gap={5} wrap="wrap" vAlign="start" style={{flex: '1 1 auto', minWidth: 0}}>
                  {withPictures ? (
                    <VStack style={{flex: 'none'}}>
                      <Thumb image={item.image} />
                    </VStack>
                  ) : null}
                  <VStack gap={1} style={{flex: '1 1 12rem', minWidth: 0}}>
                    <Text type="supporting">
                      {item.demoLabel ? (
                        <Text type="inherit" weight="semibold" style={{color: 'var(--color-text-accent)'}}>
                          {`${item.demoLabel} · `}
                        </Text>
                      ) : null}
                      {item.meta}
                    </Text>
                    {/* data-entry-*: on phones the search makes these two
                        smaller and shorter, and moves the arrow up beside
                        the line above the title (app/globals.css). */}
                    <Text
                      type="large"
                      weight="semibold"
                      style={{color: 'inherit'}}
                      data-entry-title=""
                    >
                      {item.title}
                    </Text>
                    <Text color="secondary" as="p" data-entry-summary="">
                      {item.summary}
                    </Text>
                  </VStack>
                </HStack>
                <ArrowRightIcon
                  aria-hidden
                  size="1.25em"
                  style={{flex: 'none', color: 'var(--color-icon-accent)'}}
                  data-entry-arrow=""
                />
              </HStack>
            </ClickableCard>
          </VStack>
        ))}
      </VStack>
    </Card>
  );
}
