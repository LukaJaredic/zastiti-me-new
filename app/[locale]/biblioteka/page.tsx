import type {Metadata} from 'next';
import {BookOpenTextIcon} from '@phosphor-icons/react/dist/ssr';
import {Section} from '@astryxdesign/core/Section';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {SplitArt, SplitText} from '@/components/Split';
import {PublicationList} from '@/components/PublicationList';
import {publications} from '@/content/library';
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

/**
 * Biblioteka: what there is to read, grouped by who it is for. For now
 * that is one shelf, the publications for parents. The design's other
 * shelves (guides for parents; videos and books for kids, under a fold)
 * join once they have entries, and the jump links under the title with
 * them: one shelf needs none. No picture: this page is for finding things.
 */
export default async function LibraryPage() {
  const locale = await getLocale();
  const {library, components} = await getDictionary();

  const rows = publications.map((p) => ({
    slug: p.slug,
    title: p.title[locale],
    byline: `${p.author} · ${p.publisher[locale]}`,
    description: p.description[locale],
    cover: p.cover,
    file: p.file,
  }));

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
        </VStack>
      </Section>

      {/* Heading beside the list on desktop; above it, full width, on
          tablets and phones, where half the width is too narrow for a row. */}
      <Section variant="split-list" id="publikacije">
        <SplitText>
          {/* Who the shelf is for, in the parents' teal and icon. */}
          <HStack gap={2} vAlign="center" style={{color: 'var(--color-text-info)'}}>
            <BookOpenTextIcon aria-hidden size="1.25em" />
            <Text type="supporting" weight="semibold" style={{color: 'inherit'}}>
              {components.footer.quickLinks.parents}
            </Text>
          </HStack>
          <Heading level={2}>{library.shelves.publications}</Heading>
        </SplitText>
        <SplitArt>
          <PublicationList items={rows} readLabel={library.readButton} />
        </SplitArt>
      </Section>
    </VStack>
  );
}
