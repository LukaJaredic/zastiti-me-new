import { Banner } from '@astryxdesign/core/Banner';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { BookOpenTextIcon, GameControllerIcon } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { JumpLinks } from '@/components/JumpLinks';
import {
  BookShelf,
  GuideShelf,
  PublicationShelf,
  shelfHas,
  VideoShelf,
} from '@/components/LibraryShelves';
import { SplitArt, SplitText } from '@/components/Split';
import { books, guides, videos } from '@/content/library';
import { pageMetadata } from '@/lib/metadata';
import { sections } from '@/lib/sections';
import { sentenceCase } from '@/lib/text';

import { getDictionary, getLocale } from '../dictionaries';

export async function generateMetadata(): Promise<Metadata> {
  const { metadata, components } = await getDictionary();
  return pageMetadata({
    locale: await getLocale(),
    path: '/biblioteka',
    title: metadata['library-title'],
    description: metadata['library-description'],
    siteName: components.header.siteName,
  });
}

/** The section ids the jump links point at. */
const shelf = sections.library;

/** Who a shelf is for: the audience's icon and name, in its colour. */
function ShelfFor({ audience, label }: { audience: 'parents' | 'kids'; label: string }) {
  const Icon = audience === 'parents' ? BookOpenTextIcon : GameControllerIcon;
  return (
    <HStack
      gap={2}
      vAlign="center"
      style={{
        color: audience === 'parents' ? 'var(--color-text-info)' : 'var(--color-text-warning)',
      }}
    >
      <Icon aria-hidden size="1.25em" />
      <Text type="supporting" weight="semibold" style={{ color: 'inherit' }}>
        {label}
      </Text>
    </HStack>
  );
}

/** A shelf: who it is for and its heading beside what is on it. */
function Shelf({ id, head, children }: { id: string; head: ReactNode; children: ReactNode }) {
  return (
    <Section variant="split-list" id={id}>
      <SplitText>{head}</SplitText>
      <SplitArt>{children}</SplitArt>
    </Section>
  );
}

/**
 * Biblioteka: what there is to read and watch, grouped by who it is for.
 * Kids first (videos that play on the page, then books that open in a new
 * tab), then parents under a fold (publications, then guides, each guide
 * with its own page, then the parents' videos). Jump links under the title
 * lead to each shelf. No picture: this page is for finding things.
 */
export default async function LibraryPage() {
  const locale = await getLocale();
  const messages = await getDictionary();
  const { library, kids, components } = messages;
  const { quickLinks } = components.footer;
  const hasDemo = [...guides, ...videos, ...books].some((item) => item.demo);

  const titles = {
    publications: library.shelves.publications,
    guides: library.shelves.guides,
    parentVideos: library.shelves.parentVideos,
    videos: sentenceCase(kids['videos-title']),
    books: sentenceCase(kids['ebookstore-title']),
  };

  return (
    <VStack as="article">
      <Section variant="row">
        <VStack gap={6}>
          <Heading level={1}>{sentenceCase(library.heading)}</Heading>
          <VStack style={{ maxWidth: '38rem' }}>
            <Text color="secondary" as="p">
              {library.subheading}
            </Text>
          </VStack>
          <JumpLinks
            label={components.onThisPage}
            links={[
              { id: shelf.videos, label: titles.videos },
              { id: shelf.books, label: titles.books },
              { id: shelf.publications, label: titles.publications },
              { id: shelf.guides, label: titles.guides },
              ...(shelfHas.parentVideos
                ? [{ id: shelf.parentVideos, label: titles.parentVideos }]
                : []),
            ]}
          />
          {hasDemo ? <Banner status="info" title={library.demo.notice} /> : null}
        </VStack>
      </Section>

      <Shelf
        id={shelf.videos}
        head={
          <>
            <ShelfFor audience="kids" label={quickLinks.kids} />
            <Heading level={2}>{titles.videos}</Heading>
            <Text color="secondary" as="p">
              {kids['videos-desc']}
            </Text>
          </>
        }
      >
        <VideoShelf audience="kids" locale={locale} messages={messages} />
      </Shelf>

      <Shelf
        id={shelf.books}
        head={
          <>
            <ShelfFor audience="kids" label={quickLinks.kids} />
            <Heading level={2}>{titles.books}</Heading>
            <Text color="secondary" as="p">
              {kids['ebookstore-desc']}
            </Text>
          </>
        }
      >
        <BookShelf locale={locale} messages={messages} />
      </Shelf>

      {/* The parents' half of the library, under a fold in the paper. */}
      <Section variant="row">
        <Divider variant="fold" />
      </Section>

      <Shelf
        id={shelf.publications}
        head={
          <>
            <ShelfFor audience="parents" label={quickLinks.parents} />
            <Heading level={2}>{titles.publications}</Heading>
          </>
        }
      >
        <PublicationShelf locale={locale} messages={messages} />
      </Shelf>

      <Shelf
        id={shelf.guides}
        head={
          <>
            <ShelfFor audience="parents" label={quickLinks.parents} />
            <Heading level={2}>{titles.guides}</Heading>
          </>
        }
      >
        <GuideShelf locale={locale} messages={messages} />
      </Shelf>

      {shelfHas.parentVideos ? (
        <Shelf
          id={shelf.parentVideos}
          head={
            <>
              <ShelfFor audience="parents" label={quickLinks.parents} />
              <Heading level={2}>{titles.parentVideos}</Heading>
            </>
          }
        >
          <VideoShelf audience="parents" locale={locale} messages={messages} />
        </Shelf>
      ) : null}
    </VStack>
  );
}
