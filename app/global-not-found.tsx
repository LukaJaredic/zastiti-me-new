import type {Metadata} from 'next';
import {Onest} from 'next/font/google';
import './globals.css';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import {ArrowLeftIcon, WarningCircleIcon} from '@phosphor-icons/react/dist/ssr';
import {Section} from '@astryxdesign/core/Section';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Divider} from '@astryxdesign/core/Divider';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Logo} from '@/components/Logo';
import {Illustration} from '@/components/Illustration';
import {SplitArt, SplitText} from '@/components/Split';
import {sosPath} from '@/components/siteNav';
import {sentenceCase} from '@/lib/text';
import me from '@/content/messages/me.json';
import en from '@/content/messages/en.json';
import {Providers} from './providers';

// This page bypasses app/[locale]/layout.tsx, so it loads its own fonts, CSS
// and providers. It can't know the locale, so it shows both languages.
const onest = Onest({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-onest',
  display: 'swap',
});

export const metadata: Metadata = {
  title: `${me['not-found'].title} · ${sentenceCase(en['not-found'].title)}`,
  robots: {index: false},
};

/**
 * The one 404 page (design canvas: 404). A cut-down header strip, the logo
 * home and "Prijavi nasilje", so reporting stays one tap away; no menu or
 * footer, which would need a language. Then the opening row of an inner
 * page: Montenegrin first with the main action, English under a fold in its
 * own language, beside the cut-paper child looking for the missing piece.
 */
export default function GlobalNotFound() {
  const nf = me['not-found'];
  const enNf = en['not-found'];

  return (
    <html lang="sr-Latn-ME" className={onest.variable}>
      <body>
        <Providers>
          <VStack style={{minHeight: '100svh'}}>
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
              <Section variant="split-lead-hero">
                <SplitText centred>
                  <Text weight="semibold" color="accent">
                    404
                  </Text>
                  <Heading level={1}>{nf.title}</Heading>
                  <Text color="secondary" as="p">
                    {nf.description}
                  </Text>
                  <HStack paddingBlockStart={2}>
                    <Button
                      variant="primary"
                      size="lg"
                      href="/me"
                      label={nf.backToHome}
                      icon={<ArrowLeftIcon aria-hidden size="1.25em" />}
                    />
                  </HStack>
                  {/* The same in English, under a fold. */}
                  <VStack gap={3} paddingBlockStart={4}>
                    <Divider variant="fold" />
                    <VStack paddingBlockStart={2}>
                      <Heading level={2}>
                        <span lang="en">{sentenceCase(enNf.title)}</span>
                      </Heading>
                    </VStack>
                    <Text color="secondary" as="p">
                      <span lang="en">{enNf.description}</span>
                    </Text>
                    <HStack paddingBlockStart={2}>
                      <Button
                        variant="secondary"
                        href="/en"
                        label={sentenceCase(enNf.backToHome)}
                        icon={<ArrowLeftIcon aria-hidden size="1.25em" />}
                      />
                    </HStack>
                  </VStack>
                </SplitText>
                <SplitArt centred>
                  <Illustration
                    src="/images/not-found/slagalica.webp"
                    alt=""
                    width={900}
                    height={960}
                    priority
                  />
                </SplitArt>
              </Section>
            </VStack>
          </VStack>
        </Providers>
      </body>
    </html>
  );
}
