import { notFound } from 'next/navigation';

import { hasLocale, locales } from '@/lib/i18n';
import { getMessages } from '@/lib/messages';
import { searchIndex } from '@/lib/searchIndex';

/**
 * The search index for one language, as a file: /me/search.json and
 * /en/search.json, built with the site (ARCHITECTURE.md, invariant 1). The
 * header's search fetches it the first time it opens, so no page carries
 * it. The language comes from the address: next/root-params doesn't work
 * in a route handler.
 */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(_request: Request, { params }: RouteContext<'/[locale]/search.json'>) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return Response.json(searchIndex(locale, await getMessages(locale)));
}
