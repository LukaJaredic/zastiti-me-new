import {redirect} from 'next/navigation';
import {locale} from 'next/root-params';
import {defaultLocale, hasLocale, type Locale} from '@/lib/i18n';
import type me from '@/content/messages/me.json';

/**
 * The shape every locale must match: Montenegrin is the source of truth.
 * A key missing from (or extra in) en.json fails `tsc` here.
 */
export type Messages = typeof me;

const dictionaries: Record<Locale, () => Promise<Messages>> = {
  me: () => import('@/content/messages/me.json').then((m) => m.default),
  en: () =>
    import('@/content/messages/en.json').then(
      (m) => m.default satisfies Messages,
    ),
};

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
  return dictionaries[await getLocale()]();
}
