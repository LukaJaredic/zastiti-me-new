import { Banner } from '@astryxdesign/core/Banner';
import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Metadata } from 'next';

import { EntryList } from '@/components/EntryList';
import { SplitArt, SplitText } from '@/components/Split';
import { activities } from '@/content/activities';
import { pageMetadata } from '@/lib/metadata';
import { formatDate } from '@/lib/text';

import { getDictionary, getLocale } from '../dictionaries';

export async function generateMetadata(): Promise<Metadata> {
  const { metadata, components } = await getDictionary();
  return pageMetadata({
    locale: await getLocale(),
    path: '/aktivnosti',
    title: metadata['activities-title'],
    description: metadata['activities-description'],
    siteName: components.header.siteName,
  });
}

/**
 * Aktivnosti: what the organisation did, newest first, the title and the
 * approved intro beside one sheet of entries. Each entry opens its own
 * page. While the entries are demo ones, a notice above the list says so.
 */
export default async function ActivitiesPage() {
  const locale = await getLocale();
  const { activities: copy } = await getDictionary();
  const hasDemo = activities.some((a) => a.demo);

  const rows = activities.map((a) => ({
    slug: a.slug,
    href: `/${locale}/aktivnosti/${a.slug}`,
    meta: formatDate(a.date, locale),
    title: a.title[locale],
    summary: a.summary[locale],
    demoLabel: a.demo ? copy.demo.label : undefined,
    image: a.image,
  }));

  return (
    <VStack as="article">
      {/* The intro is long text, so below desktop the list goes under it
          at full width rather than into half a tablet. */}
      <Section variant="split-form">
        <SplitText>
          <Heading level={1}>{copy.pageTitle}</Heading>
          <Text color="secondary" as="p">
            {copy.introLine1}
          </Text>
          <Text color="secondary" as="p">
            {copy.introLine2}
          </Text>
        </SplitText>
        <SplitArt>
          <VStack gap={4}>
            {hasDemo ? <Banner status="info" title={copy.demo.notice} /> : null}
            <EntryList items={rows} withPictures />
          </VStack>
        </SplitArt>
      </Section>
    </VStack>
  );
}
