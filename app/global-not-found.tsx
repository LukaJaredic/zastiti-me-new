import type {Metadata} from 'next';
import {Onest} from 'next/font/google';
import './globals.css';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import {WarningCircleIcon} from '@phosphor-icons/react/dist/ssr';
import {Section} from '@astryxdesign/core/Section';
import {VStack} from '@astryxdesign/core/VStack';
import {Button} from '@astryxdesign/core/Button';
import {Logo} from '@/components/Logo';
import {NotFound} from '@/components/NotFound';
import {sosPath} from '@/components/siteNav';
import {sentenceCase} from '@/lib/text';
import me from '@/content/messages/me.json';
import {Providers} from './providers';

// Every page answers under /me or /en, and app/[locale]/not-found.tsx is the
// real 404, with the site's header, footer and language. This one is only
// for what the proxy lets through without a language (a missing file, say):
// it bypasses app/[locale]/layout.tsx, so it loads its own fonts, CSS and
// providers, and it shows Montenegrin, the default language.
const onest = Onest({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-onest',
  display: 'swap',
});

export const metadata: Metadata = {
  title: `${sentenceCase(me['not-found'].title)} – ${me.components.header.siteName}`,
};

export default function GlobalNotFound() {
  return (
    <html lang="sr-Latn-ME" className={onest.variable}>
      <body>
        <Providers>
          <VStack style={{minHeight: '100svh'}}>
            {/* The header strip without the menu, which needs the layout. */}
            <VStack as="header">
              <Section variant="strip">
                <Logo name={me.components.header.logoAlt} href="/me" />
                <Button
                  variant="sos"
                  size="lg"
                  href={`/me${sosPath}`}
                  label={me.components.header.sosButton}
                  icon={<WarningCircleIcon aria-hidden size="1.25em" />}
                />
              </Section>
            </VStack>
            <VStack as="main">
              <NotFound copy={me['not-found']} homeHref="/me" />
            </VStack>
          </VStack>
        </Providers>
      </body>
    </html>
  );
}
