import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { ArticleBody } from '@/components/ArticleBody';
import { SplitArt, SplitText } from '@/components/Split';
import { activities, findActivity } from '@/content/activities';
import { pageMetadata } from '@/lib/metadata';
import { formatDate } from '@/lib/text';

import { getDictionary, getLocale } from '../../dictionaries';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return activities.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const activity = findActivity(slug);
  if (!activity) notFound();
  const locale = await getLocale();
  const { components } = await getDictionary();
  return pageMetadata({
    locale,
    path: `/aktivnosti/${slug}`,
    title: `${activity.title[locale]} – ${components.header.siteName}`,
    description: activity.summary[locale],
    siteName: components.header.siteName,
  });
}

/**
 * One activity (the Članak template): the way back, the title and the date
 * beside the text in the reading column, its picture above the text when
 * it has one. A demo activity says so above it all.
 *
 * The slug is URL data, so it is read inside Suspense: the route's shared
 * shell stays free of it (Partial Prefetching, see Next's "Adopting Partial
 * Prefetching" guide). Every article is prerendered, so it arrives at once.
 */
export default function ActivityPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <ActivityArticle params={params} />
    </Suspense>
  );
}

async function ActivityArticle({ params }: Props) {
  const { slug } = await params;
  const activity = findActivity(slug);
  if (!activity) notFound();
  const locale = await getLocale();
  const { activities: copy } = await getDictionary();

  return (
    <VStack as="article">
      <Section variant="split-form">
        <SplitText>
          <HStack>
            <Button
              variant="ghost"
              href={`/${locale}/aktivnosti`}
              label={copy.pageTitle}
              icon={<ArrowLeftIcon aria-hidden size="1.25em" />}
            />
          </HStack>
          <Heading level={1}>{activity.title[locale]}</Heading>
          <Text type="supporting">{formatDate(activity.date, locale)}</Text>
        </SplitText>
        <SplitArt>
          <VStack gap={6}>
            {activity.demo ? <Banner status="info" title={copy.demo.articleNotice} /> : null}
            {activity.image ? (
              <Image
                src={activity.image.src}
                alt={activity.image.alt[locale]}
                width={activity.image.width}
                height={activity.image.height}
                sizes="(min-width: 1024px) 608px, 100vw"
                preload
                style={{
                  width: '100%',
                  maxWidth: '38rem',
                  height: 'auto',
                  borderRadius: 'var(--radius-container)',
                  boxShadow: 'var(--shadow-low)',
                }}
              />
            ) : null}
            <ArticleBody blocks={activity.body[locale]} />
          </VStack>
        </SplitArt>
      </Section>
    </VStack>
  );
}
