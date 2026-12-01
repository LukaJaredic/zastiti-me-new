import { Button } from '@astryxdesign/core/Button';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import {
  ArrowRightIcon,
  BookOpenTextIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { AdviceList } from '@/components/AdviceList';
import { DoorPicture } from '@/components/DoorPicture';
import { GlossedText } from '@/components/GlossedText';
import { IconList, type IconItem } from '@/components/IconList';
import { Illustration } from '@/components/Illustration';
import { JumpLinks } from '@/components/JumpLinks';
import {
  doorShelfSize,
  GuideShelf,
  PublicationShelf,
  shelfHas,
  VideoShelf,
  ViewMore,
} from '@/components/LibraryShelves';
import { ReportLinks } from '@/components/ReportLinks';
import { sosPath } from '@/components/siteNav';
import { SplitArt, SplitBelow, SplitText } from '@/components/Split';
import { pageMetadata } from '@/lib/metadata';
import { sections as siteSections } from '@/lib/sections';
import { sentenceCase } from '@/lib/text';

import { getDictionary, getLocale } from '../dictionaries';

export async function generateMetadata(): Promise<Metadata> {
  const { metadata, components } = await getDictionary();
  return pageMetadata({
    locale: await getLocale(),
    path: '/roditelji',
    title: metadata['parents-title'],
    description: metadata['parents-description'],
    siteName: components.header.siteName,
  });
}

const sections = siteSections.parents;
const shelf = siteSections.library;

/**
 * Za roditelje: the parents' door. In the order a worried parent needs it:
 * what to do if it is happening now, where to report it on each network,
 * the advice for every day, then the app. The links under the title jump
 * to each part. The page wears the parents' teal (AudienceTheme, by URL).
 */
export default async function ParentsPage() {
  const locale = await getLocale();
  const dictionary = await getDictionary();
  const { parents, home, app, components, library, rest } = dictionary;
  const libraryTitle = sentenceCase(library.heading);
  const report = dictionary['digital-violence'];

  const emergencyTitle = sentenceCase(parents['emergency-title']);
  const adviceTitle = sentenceCase(parents['key-advice-title']);

  const advice: { title: string; points: ReactNode[] }[] = parents.advice.map((group) => ({
    title: group.title,
    points: group.points.map((point, i) => <GlossedText key={i} locale={locale} text={point} />),
  }));

  // Who to call when it escalates: a name, a link where there is one, and
  // the number or address under it.
  const contacts = parents['emergency-contacts'];
  const { cirt } = contacts;
  const tel = (phone: string) => `tel:${phone.replace(/\s/g, '')}`;
  const emergency: IconItem[] = [
    {
      icon: '/images/parents/korak-1.webp',
      title: contacts.police.name,
      details: [
        <>
          {contacts.phoneLabel}:{' '}
          <Link href={tel(contacts.police.phone)}>{contacts.police.phone}</Link>
        </>,
      ],
    },
    {
      icon: '/images/parents/korak-2.webp',
      title: (
        <Link href={cirt.href} target="_blank" rel="noopener noreferrer" weight="semibold">
          {cirt.name}
        </Link>
      ),
      details: [
        <>
          {contacts.phoneLabel}: <Link href={tel(cirt.phone)}>{cirt.phone}</Link>
        </>,
        <>
          {contacts.emailLabel}: <Link href={`mailto:${cirt.email}`}>{cirt.email}</Link>
        </>,
      ],
    },
    {
      icon: '/images/parents/korak-3.webp',
      title: (
        <Link href={`/${locale}${sosPath}`} weight="semibold">
          {contacts.team.name}
        </Link>
      ),
    },
    { icon: '/images/parents/korak-4.webp', title: contacts.school.name },
  ];

  return (
    <VStack as="article">
      <Section variant="split-lead-hero">
        <SplitText>
          {/* The opening text is one piece of the door transition: it
              rises in after the picture has set off from the home page's
              door, and sinks out on the way back (app/globals.css). */}
          <VStack gap={4} style={{ viewTransitionName: 'door-intro' }}>
            <HStack gap={2} vAlign="center">
              <BookOpenTextIcon
                aria-hidden
                size="1.25em"
                style={{ flex: 'none', color: 'var(--color-icon-accent)' }}
              />
              <Text weight="semibold" color="accent">
                {home.parentsTitle}
              </Text>
            </HStack>
            <Heading level={1}>{sentenceCase(parents['hero-title'])}</Heading>
            <VStack paddingBlockStart={2}>
              <JumpLinks
                label={components.onThisPage}
                links={[
                  { id: sections.emergency, label: emergencyTitle },
                  { id: sections.report, label: report.reportSectionTitle },
                  { id: sections.advice, label: adviceTitle },
                  { id: sections.publications, label: libraryTitle },
                ]}
              />
            </VStack>
          </VStack>
        </SplitText>
        <SplitArt centred>
          <DoorPicture
            audience="parents"
            src="/images/home/roditelji-kauc.webp"
            alt={parents['hero-image-alt']}
          />
        </SplitArt>
      </Section>

      {/* If it is happening now. Neutral ground: coral is the only colour. */}
      <Section id={sections.emergency} variant="band-muted" paddingBlock={10} paddingInline={0}>
        <Section variant="split">
          <SplitText>
            <Heading level={2}>{emergencyTitle}</Heading>
            <Text color="secondary" as="p">
              <GlossedText text={parents['emergency-description']} locale={locale} />
            </Text>
            <HStack paddingBlockStart={2}>
              <Button
                variant="sos"
                size="lg"
                href={`/${locale}${sosPath}`}
                label={sentenceCase(parents['emergency-button'])}
                icon={<WarningCircleIcon aria-hidden size="1.25em" />}
              />
            </HStack>
          </SplitText>
          <SplitArt>
            <IconList ordered items={emergency} />
          </SplitArt>
        </Section>
      </Section>

      <Section id={sections.report} variant="split">
        <SplitText>
          <Heading level={2}>{report.reportSectionTitle}</Heading>
        </SplitText>
        <SplitArt>
          <ReportLinks links={Object.values(report.reportLinks)} />
        </SplitArt>
      </Section>

      <Section id={sections.advice} variant="row" paddingBlockEnd={0}>
        <Heading level={2}>{adviceTitle}</Heading>
      </Section>
      {advice.map((group, i) => (
        <Section key={group.title} variant="split" paddingBlock={5}>
          <SplitText>
            <Heading level={3}>{group.title}</Heading>
          </SplitText>
          <SplitArt>
            <AdviceList points={group.points} />
          </SplitArt>
          {i < advice.length - 1 ? (
            <SplitBelow>
              <VStack paddingBlockStart={10}>
                <Divider variant="fold" />
              </VStack>
            </SplitBelow>
          ) : null}
        </Section>
      ))}

      {/* From the library, as on the kids' door: the publications, the
          guides and the parents' videos, two of each, with the way to the rest of the shelf.
          Below desktop the list goes under the text, at full width. */}
      <Section id={sections.publications} variant="split-form">
        <SplitText>
          <Heading level={2}>{library.shelves.publications}</Heading>
          <Text color="secondary" as="p">
            {library.subheading}
          </Text>
          <ViewMore
            href={`/${locale}/biblioteka#${shelf.publications}`}
            label={rest['view-more']}
            shelf={library.shelves.publications}
          />
        </SplitText>
        <SplitArt>
          <PublicationShelf locale={locale} messages={dictionary} limit={doorShelfSize} />
        </SplitArt>
      </Section>
      {shelfHas.guides ? (
        <Section id={sections.guides} variant="split-form">
          <SplitText>
            <Heading level={2}>{library.shelves.guides}</Heading>
            <ViewMore
              href={`/${locale}/biblioteka#${shelf.guides}`}
              label={rest['view-more']}
              shelf={library.shelves.guides}
            />
          </SplitText>
          <SplitArt>
            <GuideShelf locale={locale} messages={dictionary} limit={doorShelfSize} />
          </SplitArt>
        </Section>
      ) : null}
      {shelfHas.parentVideos ? (
        <Section id={sections.videos} variant="split-form">
          <SplitText>
            <Heading level={2}>{library.shelves.parentVideos}</Heading>
            <ViewMore
              href={`/${locale}/biblioteka#${shelf.parentVideos}`}
              label={rest['view-more']}
              shelf={library.shelves.parentVideos}
            />
          </SplitText>
          <SplitArt>
            <VideoShelf
              audience="parents"
              locale={locale}
              messages={dictionary}
              limit={doorShelfSize}
            />
          </SplitArt>
        </Section>
      ) : null}

      {/* The app, on the door's own colour. */}
      <Section variant="band-brand" paddingBlock={10} paddingInline={0}>
        <Section variant="split-lead">
          <SplitText centred>
            <Heading level={2}>{app.hero.title}</Heading>
            <Text color="secondary" as="p">
              {app.hero.body}
            </Text>
            <HStack paddingBlockStart={4}>
              <Button
                variant="on-band"
                size="lg"
                href={`/${locale}/aplikacija`}
                label={home.parentsAction}
                icon={<ArrowRightIcon aria-hidden size="1.25em" />}
              />
            </HStack>
          </SplitText>
          <SplitArt centred>
            <Illustration
              src="/images/app/otac-i-sin.webp"
              alt={app.images.hero}
              width={1106}
              height={1422}
            />
          </SplitArt>
        </Section>
      </Section>
    </VStack>
  );
}
