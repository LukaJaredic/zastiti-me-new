import type {Locale} from './i18n';
import type me from '@/content/messages/me.json';

/**
 * The shape every locale must match: Montenegrin is the source of truth.
 * A key missing from en.json fails `tsc` here.
 */
export type Messages = typeof me;

const messages: Record<Locale, () => Promise<Messages>> = {
  me: () => import('@/content/messages/me.json').then((m) => m.default),
  en: () =>
    import('@/content/messages/en.json').then(
      (m) => m.default satisfies Messages,
    ),
};

/**
 * A locale's messages, by name. Pages call getDictionary() instead, which
 * reads the locale from the address; this is for code that can't (a route
 * handler: next/root-params doesn't work there).
 */
export function getMessages(locale: Locale): Promise<Messages> {
  return messages[locale]();
}
