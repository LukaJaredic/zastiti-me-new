import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import {
  ArrowRightIcon,
  BookOpenTextIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react/dist/ssr';
import {Section} from '@astryxdesign/core/Section';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Button} from '@astryxdesign/core/Button';
import {Divider} from '@astryxdesign/core/Divider';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {SplitArt, SplitBelow, SplitText} from '@/components/Split';
import {DoorPicture} from '@/components/DoorPicture';
import {GlossedText} from '@/components/GlossedText';
import {IconList} from '@/components/IconList';
import {Illustration} from '@/components/Illustration';
import {JumpLinks} from '@/components/JumpLinks';
import {
  GuideShelf,
  PublicationShelf,
  VideoShelf,
  ViewMore,
  doorShelfSize,
  shelfHas,
} from '@/components/LibraryShelves';
import {ReportLinks} from '@/components/ReportLinks';
import {sosPath} from '@/components/siteNav';
import {pageMetadata} from '@/lib/metadata';
import {sections as siteSections} from '@/lib/sections';
import {sentenceCase} from '@/lib/text';
import type {Locale} from '@/lib/i18n';
import {getDictionary, getLocale} from '../dictionaries';

export async function generateMetadata(): Promise<Metadata> {
  const {metadata, components} = await getDictionary();
  return pageMetadata({
    locale: await getLocale(),
    path: '/roditelji',
    title: metadata['parents-title'],
    description: metadata['parents-description'],
    siteName: components.header.siteName,
  });
}

/** A sentence the copy gives in pieces, with its key words set apart. */
type Marked = {part1?: string; highlight: string; part2?: string};

/**
 * The pieces as one sentence, the key words in ink and semibold. The plain
 * parts may carry glossary marks ([[words|slug]]), which become popovers.
 */
function Mark({text, locale}: {text: Marked; locale: Locale}) {
  return (
    <>
      {text.part1 ? (
        <>
          <GlossedText text={text.part1} locale={locale} />{' '}
        </>
      ) : null}
      <Text as="span" weight="semibold" color="primary">
        {text.highlight}
      </Text>
      {text.part2 ? (
        <>
          {' '}
          <GlossedText text={text.part2} locale={locale} />
        </>
      ) : null}
    </>
  );
}

/** The same pieces as plain text, for a heading. */
const plain = (text: Marked) =>
  [text.part1, text.highlight, text.part2].filter(Boolean).join(' ');

/** One point of advice: a list item in the running text's colour. */
function Point({children}: {children: ReactNode}) {
  return (
    <VStack as="li">
      <Text color="secondary">{children}</Text>
    </VStack>
  );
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
  const {parents, home, app, components, library, rest} = dictionary;
  const libraryTitle = sentenceCase(library.heading);
  const report = dictionary['digital-violence'];

  const emergencyTitle = sentenceCase(parents['emergency-title']);
  const adviceTitle = sentenceCase(parents['key-advice-title']);

  const advice: {title: string; points: ReactNode[]}[] = [
    {
      title: plain(parents['advice1-title']),
      points: [
        <Mark key="1" locale={locale} text={parents['advice1-item1']} />,
        <Mark
          key="2"
          locale={locale}
          text={{
            part1: parents['advice1-item2-intro'],
            highlight: Object.values(parents.platform).join(', '),
          }}
        />,
        <Mark key="3" locale={locale} text={parents['advice1-item3']} />,
      ],
    },
    {
      title: plain(parents['advice2-title']),
      points: [
        <Mark key="1" locale={locale} text={parents['advice2-item1']} />,
        <Mark key="2" locale={locale} text={parents['advice2-item2']} />,
        <Mark key="3" locale={locale} text={parents['advice2-item3']} />,
        <Mark key="4" locale={locale} text={parents['advice2-item4']} />,
      ],
    },
    {
      title: plain(parents['advice3-title']),
      points: [
        <Mark key="1" locale={locale} text={parents['advice3-item1']} />,
        <Mark key="2" locale={locale} text={parents['advice3-item2']} />,
        <Mark key="3" locale={locale} text={parents['advice3-item3']} />,
        <Mark key="4" locale={locale} text={parents['advice3-item4']} />,
      ],
    },
  ];

  return (
    <VStack as="article">
      <Section variant="split-lead-hero">
        <SplitText>
          {/* The opening text is one piece of the door transition: it
              rises in after the picture has set off from the home page's
              door, and sinks out on the way back (app/globals.css). */}
          <VStack gap={4} style={{viewTransitionName: 'door-intro'}}>
            <HStack gap={2} vAlign="center">
              <BookOpenTextIcon
                aria-hidden
                size="1.25em"
                style={{flex: 'none', color: 'var(--color-icon-accent)'}}
              />
              <Text weight="semibold" color="accent">
                {home.parentsTitle}
              </Text>
            </HStack>
            <Heading level={1}>{sentenceCase(parents['hero-title'])}</Heading>
            <Text color="secondary" as="p">
              <GlossedText text={parents['hero-subtitle']} locale={locale} />
            </Text>
            <VStack paddingBlockStart={2}>
              <JumpLinks
                label={components.onThisPage}
                links={[
                  {id: sections.emergency, label: emergencyTitle},
                  {id: sections.report, label: report.reportSectionTitle},
                  {id: sections.advice, label: adviceTitle},
                  {id: sections.publications, label: libraryTitle},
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
      <Section
        id={sections.emergency}
        variant="band-muted"
        paddingBlock={10}
        paddingInline={0}
      >
        <Section variant="split">
          <SplitText>
            <Heading level={2}>{emergencyTitle}</Heading>
            <Text color="secondary" as="p">
              <Mark text={parents['emergency-description']} locale={locale} />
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
            <IconList
              ordered
              items={[
                parents['emergency-item1'],
                parents['emergency-item2'],
                parents['emergency-item3'],
                parents['emergency-item4'],
              ].map((title, i) => ({icon: `/images/parents/korak-${i + 1}.webp`, title}))}
            />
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
            <VStack as="ul" gap={4} style={{listStyle: 'none', margin: 0, padding: 0}}>
              {group.points.map((point, j) => (
                <Point key={j}>{point}</Point>
              ))}
            </VStack>
          </SplitArt>
          <SplitBelow>
            <VStack gap={5} paddingBlockStart={10}>
              <Divider variant="fold" />
              {i === advice.length - 1 ? (
                <Text type="supporting" as="p">
                  {parents['source-label']}{' '}
                  <Link href={parents['source-href']} target="_blank" rel="noopener noreferrer">
                    {parents['source-link']}
                  </Link>
                </Text>
              ) : null}
            </VStack>
          </SplitBelow>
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
            <VideoShelf audience="parents" locale={locale} messages={dictionary} limit={doorShelfSize} />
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
