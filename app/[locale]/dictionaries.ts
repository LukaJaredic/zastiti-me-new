import { redirect } from 'next/navigation';
import { locale } from 'next/root-params';

import { defaultLocale, hasLocale, type Locale } from '@/lib/i18n';
import { getMessages, type Messages } from '@/lib/messages';

export type { Messages };

/**
 * The current request's locale, read from the [locale] root segment. An
 * address whose first part is no language reaches here only when the proxy
 * let it through (it skips anything that looks like a file, /nema.pdf):
 * send it to the 404 page in Montenegrin, the default language, which
 * /<locale>/404 shows through the catch-all route.
 */
export async function getLocale(): Promise<Locale> {
  const value = await locale();
  if (!hasLocale(value)) redirect(`/${defaultLocale}/404`);
  return value;
}

/** Messages for the current locale. Server Components only. */
export async function getDictionary(): Promise<Messages> {
  return getMessages(await getLocale());
}
