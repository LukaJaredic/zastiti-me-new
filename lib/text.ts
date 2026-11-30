import type {Locale} from './i18n';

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
