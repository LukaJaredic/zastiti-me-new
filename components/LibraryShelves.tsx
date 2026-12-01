import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr';

import type { Messages } from '@/app/[locale]/dictionaries';
import { books, guides, publications, videosFor, type VideoAudience } from '@/content/library';
import type { Locale } from '@/lib/i18n';

import { BookCard } from './BookCard';
import { EntryList } from './EntryList';
import { listGrid } from './listGrid';
import { PublicationList } from './PublicationList';
import { VideoCard } from './VideoCard';

/**
 * What is on the library's shelves, shared by the library page and the
 * two doors, which show the same shelves under their own headings: the
 * parents' door the publications, guides and parents' videos, the kids'
 * door the kids' videos and books. Each takes the locale and the messages and reads the collection
 * itself, so the pages only place it. A publication, a video and a book
 * each carry an id (the slug, the YouTube id), which is where the search
 * opens them (lib/searchIndex.ts).
 */

type ShelfProps = {
  locale: Locale;
  messages: Messages;
  /** Show only the first few (a door shows two, then "Pogledaj više"). */
  limit?: number;
};

const demoLabel = (messages: Messages, isDemo?: boolean) =>
  isDemo ? messages.library.demo.label : undefined;

export function PublicationShelf({ locale, messages, limit }: ShelfProps) {
  return (
    <PublicationList
      readLabel={messages.library.readButton}
      items={publications.slice(0, limit).map((p) => ({
        slug: p.slug,
        title: p.title,
        byline: [p.author, p.publisher[locale]].filter(Boolean).join(' · '),
        description: p.description?.[locale],
        cover: p.cover,
        file: p.file,
      }))}
    />
  );
}

export function GuideShelf({ locale, messages, limit }: ShelfProps) {
  return (
    <EntryList
      items={guides.slice(0, limit).map((g) => ({
        slug: g.slug,
        href: `/${locale}/biblioteka/vodici/${g.slug}`,
        meta: messages.rest[g.topic],
        title: g.title[locale],
        summary: g.summary[locale],
        demoLabel: demoLabel(messages, g.demo),
      }))}
    />
  );
}

/** One audience's videos: the kids' shelf or the parents'. */
export function VideoShelf({
  messages,
  limit,
  audience,
}: ShelfProps & { audience: VideoAudience }) {
  return (
    <VStack
      as="ul"
      style={listGrid({
        minColumn: 'calc(60 * var(--spacing-1))',
        maxColumns: 2,
        columnGap: 'var(--spacing-8)',
      })}
    >
      {videosFor(audience)
        .slice(0, limit)
        .map((v) => (
          <VStack as="li" key={v.youtubeId} id={v.youtubeId}>
            <VideoCard
              youtubeId={v.youtubeId}
              title={v.title}
              source={v.source}
              thumbnail={v.thumbnail}
              playLabel={messages.library.playVideo.replace('{title}', v.title)}
              demoLabel={demoLabel(messages, v.demo)}
            />
          </VStack>
        ))}
    </VStack>
  );
}

export function BookShelf({ messages, limit }: ShelfProps) {
  return (
    <VStack
      as="ul"
      style={{
        ...listGrid({
          minColumn: 'calc(36 * var(--spacing-1))',
          maxColumns: 4,
          columnGap: 'var(--spacing-6)',
        }),
        // Book-sized columns that stay empty when there are few books,
        // rather than stretching two covers across the row.
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 9rem), 1fr))',
      }}
    >
      {books.slice(0, limit).map((b) => (
        <VStack as="li" key={b.slug} id={b.slug}>
          <BookCard
            title={b.title}
            source={b.source}
            url={b.url}
            cover={b.cover}
            readLabel={messages.library.readButton}
            demoLabel={demoLabel(messages, b.demo)}
          />
        </VStack>
      ))}
    </VStack>
  );
}

/**
 * "Pogledaj više" under a door's shelf, to the same shelf in the library.
 * Its accessible name says which shelf ("Pogledaj više: Video vodiči").
 */
export function ViewMore({ href, label, shelf }: { href: string; label: string; shelf: string }) {
  return (
    <HStack>
      <Link href={href} aria-label={`${label}: ${shelf}`}>
        <HStack as="span" gap={2} vAlign="center">
          <Text weight="semibold" style={{ color: 'inherit' }}>
            {label}
          </Text>
          <ArrowRightIcon aria-hidden size="1.25em" />
        </HStack>
      </Link>
    </HStack>
  );
}

/**
 * How many items a door shows from each shelf, so its "Pogledaj više" has
 * more behind it. The library page shows them all.
 */
export const doorShelfSize = 2;

/** Whether a door has anything to show from a shelf. */
export const shelfHas = {
  publications: publications.length > 0,
  guides: guides.length > 0,
  parentVideos: videosFor('parents').length > 0,
  videos: videosFor('kids').length > 0,
  books: books.length > 0,
};
