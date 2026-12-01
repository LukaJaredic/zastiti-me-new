import { VStack } from '@astryxdesign/core/VStack';
import type { Metadata } from 'next';

import { NotFound } from '@/components/NotFound';
import { sentenceCase } from '@/lib/text';

import { getDictionary, getLocale } from './dictionaries';

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getDictionary();
  const { title } = messages['not-found'];
  return { title: `${sentenceCase(title)} – ${messages.components.header.siteName}` };
}

/**
 * The 404 inside the site: header, footer and one language, the one in the
 * address. Shown for any address under /me or /en that has no page (the
 * catch-all route beside it calls notFound()) and for every notFound() in a
 * page, such as an unknown activity.
 */
export default async function LocaleNotFound() {
  const locale = await getLocale();
  const messages = await getDictionary();
  return (
    <VStack as="article">
      <NotFound
        copy={{ ...messages['not-found'], home: messages.components.header.menu.home }}
        homeHref={`/${locale}`}
      />
    </VStack>
  );
}
