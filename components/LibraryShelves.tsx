import {ArrowRightIcon} from '@phosphor-icons/react/dist/ssr';
import {HStack} from '@astryxdesign/core/HStack';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {PublicationList} from './PublicationList';
import {EntryList} from './EntryList';
import {VideoCard} from './VideoCard';
import {BookCard} from './BookCard';
import {listGrid} from './listGrid';
import {books, guides, publications, videos} from '@/content/library';
import type {Messages} from '@/app/[locale]/dictionaries';
import type {Locale} from '@/lib/i18n';

/**
 * What is on the library's shelves, shared by the library page and the
 * two doors, which show the same shelves under their own headings: the
 * parents' door the publications and guides, the kids' door the videos and
 * books. Each takes the locale and the messages and reads the collection
 * itself, so the pages only place it.
 */

type ShelfProps = {locale: Locale; messages: Messages};

const demoLabel = (messages: Messages, isDemo?: boolean) =>
  isDemo ? messages.library.demo.label : undefined;

export function PublicationShelf({locale, messages}: ShelfProps) {
  return (
    <PublicationList
      readLabel={messages.library.readButton}
      items={publications.map((p) => ({
        slug: p.slug,
        title: p.title,
        byline: `${p.author} · ${p.publisher[locale]}`,
        description: p.description[locale],
        cover: p.cover,
        file: p.file,
      }))}
    />
  );
}

export function GuideShelf({locale, messages}: ShelfProps) {
  return (
    <EntryList
      items={guides.map((g) => ({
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

export function VideoShelf({messages}: ShelfProps) {
  return (
    <VStack
      as="ul"
      style={listGrid({
        minColumn: 'calc(60 * var(--spacing-1))',
        maxColumns: 2,
        columnGap: 'var(--spacing-8)',
      })}
    >
      {videos.map((v) => (
        <VStack as="li" key={v.youtubeId}>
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

export function BookShelf({messages}: ShelfProps) {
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
      {books.map((b) => (
        <VStack as="li" key={b.slug}>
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
export function ViewMore({href, label, shelf}: {href: string; label: string; shelf: string}) {
  return (
    <HStack>
      <Link href={href} aria-label={`${label}: ${shelf}`}>
        <HStack as="span" gap={2} vAlign="center">
          <Text weight="semibold" style={{color: 'inherit'}}>
            {label}
          </Text>
          <ArrowRightIcon aria-hidden size="1.25em" />
        </HStack>
      </Link>
    </HStack>
  );
}

/** Whether a door has anything to show from a shelf. */
export const shelfHas = {
  publications: publications.length > 0,
  guides: guides.length > 0,
  videos: videos.length > 0,
  books: books.length > 0,
};
