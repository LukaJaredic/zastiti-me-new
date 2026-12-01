import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { GlossedText } from '@/components/GlossedText';
import { IconList } from '@/components/IconList';
import { Illustration } from '@/components/Illustration';
import { PartnerList } from '@/components/PartnerList';
import { SplitArt, SplitText } from '@/components/Split';
import { TeamList } from '@/components/TeamList';
import { partners } from '@/content/partners';
import { team } from '@/content/team';
import { pageMetadata } from '@/lib/metadata';
import { sections } from '@/lib/sections';
import { sentenceCase } from '@/lib/text';

import { getDictionary, getLocale } from '../dictionaries';

export async function generateMetadata(): Promise<Metadata> {
  const { metadata, components } = await getDictionary();
  return pageMetadata({
    locale: await getLocale(),
    path: '/o-nama',
    title: metadata['about-title'],
    description: metadata['about-description'],
    siteName: components.header.siteName,
  });
}

const icon = (name: string) => `/images/about/aktivnost-${name}.webp`;

/** A paragraph of a row's text: body size (16px). */
function Para({ children }: { children: ReactNode }) {
  return (
    <Text color="secondary" as="p">
      {children}
    </Text>
  );
}

/**
 * O nama. A hero, the mission beside the story, what we do, who does it,
 * who helps, and how to help. Laid out like Aplikacija: the opening and
 * closing rows are text beside a picture at 7:5, every row between is text
 * beside its content at 5:7 (the theme's split rows: equal halves on
 * tablets, stacked on phones).
 */
export default async function AboutPage() {
  const locale = await getLocale();
  const { about, collaborators } = await getDictionary();
  const { activities, support } = about;

  return (
    <VStack as="article">
      <Section variant="split-lead-hero">
        <SplitText>
          <Heading level={1}>{about.hero.subtitle}</Heading>
          <Para>
            <GlossedText text={about.mission.para1} locale={locale} />
          </Para>
        </SplitText>
        <SplitArt centred>
          <Illustration
            src="/images/about/zajedno.webp"
            alt={about.images.together}
            width={1254}
            height={1254}
            priority
          />
        </SplitArt>
      </Section>

      <Section id={sections.about.mission} variant="split">
        <SplitText>
          <Heading level={2}>{sentenceCase(about.mission.title)}</Heading>
          <Para>{about.mission.para2}</Para>
        </SplitText>
        <SplitArt>
          <VStack gap={4}>
            <Heading level={2}>{sentenceCase(about.history.title)}</Heading>
            <Para>{about.history.para}</Para>
          </VStack>
        </SplitArt>
      </Section>

      <Section id={sections.about.activities} variant="split">
        <SplitText>
          <Heading level={2}>{sentenceCase(activities.title)}</Heading>
        </SplitText>
        <SplitArt>
          <IconList
            items={[
              { icon: icon('pomoc'), ...activities.freeHelp },
              { icon: icon('edukacija'), ...activities.education },
              { icon: icon('radionice'), ...activities.workshops },
              { icon: icon('istrazivanje'), ...activities.research },
            ]}
          />
        </SplitArt>
      </Section>

      <Section id={sections.about.team} variant="split">
        <SplitText>
          <Heading level={2}>{sentenceCase(collaborators['team-title'])}</Heading>
          <Para>{collaborators.description}</Para>
        </SplitText>
        <SplitArt>
          <TeamList
            fields={team.map((field) => ({
              label: field.label[locale],
              members: field.members.map((m) => ({ name: m.name, role: m.role[locale] })),
            }))}
          />
        </SplitArt>
      </Section>

      <Section
        id={sections.about.partners}
        variant="band-muted"
        paddingBlock={10}
        paddingInline={0}
      >
        <Section variant="split">
          <SplitText>
            <Heading level={2}>{sentenceCase(collaborators['partners-title'])}</Heading>
            <Para>{collaborators['partners-description']}</Para>
          </SplitText>
          <SplitArt>
            <PartnerList partners={partners.map((p) => ({ ...p, name: p.name[locale] }))} />
          </SplitArt>
        </Section>
      </Section>

      <Section id={sections.about.support} variant="band-brand" paddingBlock={10} paddingInline={0}>
        <Section variant="split-lead">
          <SplitText centred>
            <Heading level={2}>{sentenceCase(support.title)}</Heading>
            {/* Each way to help leads to the contact page. */}
            <VStack as="ul" gap={4} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {[support.donate, support.volunteer, support.spread].map((way) => (
                <VStack as="li" key={way.title} gap={1}>
                  <Link
                    href={`/${locale}${support.ctaHref}`}
                    type="large"
                    weight="semibold"
                    // The band is the accent colour: the link takes its ink
                    // and an underline instead.
                    color="primary"
                    hasUnderline
                    isStandalone
                  >
                    <HStack as="span" gap={2} vAlign="center">
                      {sentenceCase(way.title)}
                      <ArrowRightIcon aria-hidden size="1em" />
                    </HStack>
                  </Link>
                  <Para>{way.description}</Para>
                </VStack>
              ))}
            </VStack>
          </SplitText>
          <SplitArt centred>
            <Illustration
              src="/images/about/stit.webp"
              alt={about.images.shield}
              width={1586}
              height={992}
            />
          </SplitArt>
        </Section>
      </Section>
    </VStack>
  );
}
