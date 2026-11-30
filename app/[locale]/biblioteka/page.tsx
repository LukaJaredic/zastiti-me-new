import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import {BookOpenTextIcon, GameControllerIcon} from '@phosphor-icons/react/dist/ssr';
import {Section} from '@astryxdesign/core/Section';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Banner} from '@astryxdesign/core/Banner';
import {Divider} from '@astryxdesign/core/Divider';
import {Heading, Text} from '@astryxdesign/core/Text';
import {SplitArt, SplitText} from '@/components/Split';
import {PublicationList} from '@/components/PublicationList';
import {EntryList} from '@/components/EntryList';
import {VideoCard} from '@/components/VideoCard';
import {BookCard} from '@/components/BookCard';
import {JumpLinks} from '@/components/JumpLinks';
import {listGrid} from '@/components/listGrid';
import {books, guides, publications, videos} from '@/content/library';
import {pageMetadata} from '@/lib/metadata';
import {sentenceCase} from '@/lib/text';
import {getDictionary, getLocale} from '../dictionaries';

export async function generateMetadata(): Promise<Metadata> {
  const {metadata, components} = await getDictionary();
  return pageMetadata({
    locale: await getLocale(),
    path: '/biblioteka',
    title: metadata['library-title'],
    description: metadata['library-description'],
    siteName: components.header.siteName,
  });
}

/** The section ids the jump links point at. */
const shelf = {
  publications: 'publikacije',
  guides: 'vodici',
  videos: 'video',
  books: 'knjige',
} as const;

/** Who a shelf is for: the audience's icon and name, in its colour. */
function ShelfFor({audience, label}: {audience: 'parents' | 'kids'; label: string}) {
  const Icon = audience === 'parents' ? BookOpenTextIcon : GameControllerIcon;
  return (
    <HStack
      gap={2}
      vAlign="center"
      style={{color: audience === 'parents' ? 'var(--color-text-info)' : 'var(--color-text-warning)'}}
    >
      <Icon aria-hidden size="1.25em" />
      <Text type="supporting" weight="semibold" style={{color: 'inherit'}}>
        {label}
      </Text>
    </HStack>
  );
}

/** A shelf: who it is for and its heading beside what is on it. */
function Shelf({
  id,
  head,
  children,
}: {
  id: string;
  head: ReactNode;
  children: ReactNode;
}) {
  return (
    <Section variant="split-list" id={id}>
      <SplitText>{head}</SplitText>
      <SplitArt>{children}</SplitArt>
    </Section>
  );
}

/**
 * Biblioteka: what there is to read and watch, grouped by who it is for.
 * Parents first (publications, then guides, each guide with its own page),
 * then kids under a fold (videos that play on the page, then books that
 * open in a new tab). Jump links under the title lead to each shelf. No
 * picture: this page is for finding things.
 */
export default async function LibraryPage() {
  const locale = await getLocale();
  const {library, kids, rest, components} = await getDictionary();
  const {quickLinks} = components.footer;
  const demoLabel = (isDemo?: boolean) => (isDemo ? library.demo.label : undefined);
  const hasDemo = [...guides, ...videos, ...books].some((item) => item.demo);

  const titles = {
    publications: library.shelves.publications,
    guides: library.shelves.guides,
    videos: sentenceCase(kids['videos-title']),
    books: sentenceCase(kids['ebookstore-title']),
  };

  return (
    <VStack as="article">
      <Section variant="row">
        <VStack gap={6}>
          <Heading level={1}>{sentenceCase(library.heading)}</Heading>
          <VStack style={{maxWidth: '38rem'}}>
            <Text color="secondary" as="p">
              {library.subheading}
            </Text>
          </VStack>
          <JumpLinks
            label={components.onThisPage}
            links={[
              {id: shelf.publications, label: titles.publications},
              {id: shelf.guides, label: titles.guides},
              {id: shelf.videos, label: titles.videos},
              {id: shelf.books, label: titles.books},
            ]}
          />
          {hasDemo ? <Banner status="info" title={library.demo.notice} /> : null}
        </VStack>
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
        <PublicationList
          readLabel={library.readButton}
          items={publications.map((p) => ({
            slug: p.slug,
            title: p.title,
            byline: `${p.author} · ${p.publisher[locale]}`,
            description: p.description[locale],
            cover: p.cover,
            file: p.file,
          }))}
        />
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
        <EntryList
          items={guides.map((g) => ({
            slug: g.slug,
            href: `/${locale}/biblioteka/vodici/${g.slug}`,
            meta: rest[g.topic],
            title: g.title[locale],
            summary: g.summary[locale],
            demoLabel: demoLabel(g.demo),
          }))}
        />
      </Shelf>

      {/* The kids' half of the library, under a fold in the paper. */}
      <Section variant="row">
        <Divider variant="fold" />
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
                playLabel={library.playVideo.replace('{title}', v.title)}
                demoLabel={demoLabel(v.demo)}
              />
            </VStack>
          ))}
        </VStack>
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
        <VStack
          as="ul"
          style={{
            // Book-sized columns that stay empty when there are few books,
            // rather than stretching two covers across the row.
            ...listGrid({
              minColumn: 'calc(36 * var(--spacing-1))',
              maxColumns: 4,
              columnGap: 'var(--spacing-6)',
            }),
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
                readLabel={library.readButton}
                demoLabel={demoLabel(b.demo)}
              />
            </VStack>
          ))}
        </VStack>
      </Shelf>
    </VStack>
  );
}
