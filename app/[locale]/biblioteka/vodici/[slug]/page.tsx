import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { ArticleBody } from '@/components/ArticleBody';
import { SplitArt, SplitText } from '@/components/Split';
import { findGuide, guides } from '@/content/library';
import { pageMetadata } from '@/lib/metadata';
import { sentenceCase } from '@/lib/text';

import { getDictionary, getLocale } from '../../../dictionaries';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();
  const locale = await getLocale();
  const { components } = await getDictionary();
  return pageMetadata({
    locale,
    path: `/biblioteka/vodici/${slug}`,
    title: `${guide.title[locale]} – ${components.header.siteName}`,
    description: guide.summary[locale],
    siteName: components.header.siteName,
  });
}

/**
 * One guide for parents (the Članak template): the way back to the
 * library, the title and its topic beside the text. A demo guide says so
 * above its text. The slug is read inside Suspense, as on an activity's
 * page.
 */
export default function GuidePage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <GuideArticle params={params} />
    </Suspense>
  );
}

async function GuideArticle({ params }: Props) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();
  const locale = await getLocale();
  const { library, rest } = await getDictionary();

  return (
    <VStack as="article">
      <Section variant="split-form">
        <SplitText>
          <HStack>
            <Button
              variant="ghost"
              href={`/${locale}/biblioteka#vodici`}
              label={sentenceCase(library.heading)}
              icon={<ArrowLeftIcon aria-hidden size="1.25em" />}
            />
          </HStack>
          <Text type="supporting">{rest[guide.topic]}</Text>
          <Heading level={1}>{guide.title[locale]}</Heading>
        </SplitText>
        <SplitArt>
          <VStack gap={6}>
            {guide.demo ? <Banner status="info" title={library.demo.guideNotice} /> : null}
            <ArticleBody blocks={guide.body[locale]} />
          </VStack>
        </SplitArt>
      </Section>
    </VStack>
  );
}
