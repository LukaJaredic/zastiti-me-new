import type { Locale } from './i18n';

/*
 * The two marks the copy may carry, written by hand in the messages. Both
 * are global, for matchAll and replace; neither keeps state between uses.
 */

/** `[[words as they stand|slug]]`: a glossary term (content/glossary.ts). */
export const glossaryMark = /\[\[([^\]|]+)\|([a-z0-9-]+)\]\]/g;

/** `**key words**`: the words a sentence stresses. */
export const strongMark = /\*\*(.+?)\*\*/g;

/** Copy without its marks, as plain text: the words alone. */
export function withoutMarks(text: string): string {
  return text.replace(glossaryMark, '$1').replace(strongMark, '$1');
}

/**
 * The approved copy title-cases some headings ("Naša Misija"); the design
 * system sets titles and buttons in sentence case ("Naša misija"). This is
 * the one edit allowed to approved copy (ARCHITECTURE.md, invariant 4).
 */
export function sentenceCase(text: string): string {
  return text.charAt(0) + text.slice(1).toLowerCase();
}

/** An ISO date (YYYY-MM-DD) as the page's language writes it: "12. novembar 2026.", "12 November 2026". */
export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'me' ? 'sr-Latn-ME' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso));
}
