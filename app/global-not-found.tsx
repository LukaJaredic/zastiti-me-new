import { redirect } from 'next/navigation';

import { defaultLocale } from '@/lib/i18n';

/**
 * Only for the little that reaches Next without a language (a missing
 * file, say): every page answers under /me or /en, and the proxy sends any
 * other address there. Rather than a second 404 design, send the visitor to
 * the real one, inside the site, in Montenegrin (the default language;
 * the site never guesses from the browser). /me/404 is answered by the
 * catch-all route, which shows app/[locale]/not-found.tsx.
 */
export default function GlobalNotFound() {
  redirect(`/${defaultLocale}/404`);
}
