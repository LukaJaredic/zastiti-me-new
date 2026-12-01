import { Button } from '@astryxdesign/core/Button';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { GameControllerIcon, WarningCircleIcon } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';

import { AdviceList } from '@/components/AdviceList';
import { Answer } from '@/components/Answer';
import { DoorPicture } from '@/components/DoorPicture';
import { GlossedText } from '@/components/GlossedText';
import { IconList } from '@/components/IconList';
import { JumpLinks } from '@/components/JumpLinks';
import {
  BookShelf,
  doorShelfSize,
  shelfHas,
  VideoShelf,
  ViewMore,
} from '@/components/LibraryShelves';
import { Questions } from '@/components/Questions';
import { Quiz } from '@/components/Quiz';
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
    path: '/djeca',
    title: metadata['kids-title'],
    description: metadata['kids-description'],
    siteName: components.header.siteName,
  });
}

const sections = siteSections.kids;
const shelf = siteSections.library;

const icon = (name: string) => `/images/kids/nasilje-${name}.webp`;

/**
 * Za djecu: the kids' door. In the order of a child's questions: what is
 * it (digital violence, with three examples), is it happening to me (the
 * ten questions), what do I do (report to us or on the network), how do I
 * stay safe (the tips for each age), then the quiz. The first three parts are the
 * old Digitalno nasilje page, which this one replaces. The links under the
 * title jump to each part. The page wears the kids' sun (AudienceTheme).
 */
export default async function KidsPage() {
  const locale = await getLocale();
  const dictionary = await getDictionary();
  const { kids, home, sos, components, rest } = dictionary;
  const videosTitle = sentenceCase(kids['videos-title']);
  const booksTitle = sentenceCase(kids['ebookstore-title']);
  const violence = dictionary['digital-violence'];
  const { tips, quiz } = components;

  const tipsTitle = sentenceCase(tips.advice.title);
  const quizTitle = sentenceCase(quiz.title);
  const ages = [
    { age: tips.ageGroups.under8, points: tips.advice.under8 },
    { age: tips.ageGroups['8-12'], points: tips.advice['8-12'] },
    { age: tips.ageGroups['13-plus'], points: tips.advice['13-plus'] },
  ];

  return (
    <VStack as="article">
      <Section variant="split-lead-hero-flip">
        <SplitText>
          {/* The opening text is one piece of the door transition: it
              rises in after the picture has set off from the home page's
              door, and sinks out on the way back (app/globals.css). */}
          <VStack gap={4} style={{ viewTransitionName: 'door-intro' }}>
            <HStack gap={2} vAlign="center">
              <GameControllerIcon
                aria-hidden
                size="1.25em"
                style={{ flex: 'none', color: 'var(--color-icon-accent)' }}
              />
              <Text weight="semibold" color="accent">
                {home.kidsTitle}
              </Text>
            </HStack>
            <Heading level={1}>{sentenceCase(kids['hero-title'])}</Heading>
            <Text color="secondary" as="p">
              {kids['hero-subtitle']}
            </Text>
            <VStack paddingBlockStart={2}>
              <JumpLinks
                label={components.onThisPage}
                links={[
                  { id: sections.violence, label: violence.pageTitle },
                  { id: sections.questions, label: violence.faqSectionTitle },
                  { id: sections.report, label: sos['hero-title'] },
                  { id: sections.tips, label: tipsTitle },
                  // "Kviz: koliko si siguran…": the word before the colon.
                  { id: sections.quiz, label: quizTitle.split(':')[0] },
                ]}
              />
            </VStack>
          </VStack>
        </SplitText>
        <SplitArt centred>
          <DoorPicture
            audience="kids"
            src="/images/home/djeca-papir.webp"
            alt={kids['hero-image-alt']}
          />
        </SplitArt>
      </Section>

      <Section id={sections.violence} variant="split">
        <SplitText>
          <Heading level={2}>{violence.pageTitle}</Heading>
          <Text color="secondary" as="p">
            {violence.introLine1}
          </Text>
          <Text color="secondary" as="p">
            <GlossedText text={violence.introLine2} locale={locale} />
          </Text>
        </SplitText>
        <SplitArt>
          <IconList
            items={[
              { icon: icon('neistine'), ...violence.examples.spreadingFalse },
              { icon: icon('prijetnje'), ...violence.examples.threats },
              { icon: icon('predstavljanje'), ...violence.examples.impersonation },
            ]}
          />
        </SplitArt>
      </Section>

      <Section id={sections.questions} variant="split">
        <SplitText>
          <Heading level={2}>{violence.faqSectionTitle}</Heading>
          <Text type="supporting" as="p">
            {violence.footerText}{' '}
            <Link href={violence.footerLink.href} target="_blank" rel="noopener noreferrer">
              {violence.footerLink.name}
            </Link>
          </Text>
        </SplitText>
        <SplitArt>
          <Questions
            items={Object.entries(violence.faqs).map(([id, faq]) => ({
              id,
              question: faq.question,
              answer: <Answer html={faq.answer} locale={locale} />,
            }))}
          />
        </SplitArt>
      </Section>

      {/* Report to us, or on the network itself. Neutral ground: coral is
          the only colour here. */}
      <Section id={sections.report} variant="band-muted" paddingBlock={10} paddingInline={0}>
        <Section variant="split">
          <SplitText>
            <Heading level={2}>{sos['hero-title']}</Heading>
            <Text color="secondary" as="p">
              {sos['hero-subtitle']}
            </Text>
            <HStack paddingBlockStart={2}>
              <Button
                variant="sos"
                size="lg"
                href={`/${locale}${sosPath}`}
                label={home.sosAction}
                icon={<WarningCircleIcon aria-hidden size="1.25em" />}
              />
            </HStack>
          </SplitText>
          <SplitArt>
            <VStack gap={4}>
              <Heading level={2}>{violence.reportSectionTitle}</Heading>
              <ReportLinks links={Object.values(violence.reportLinks)} />
            </VStack>
          </SplitArt>
        </Section>
      </Section>

      {/* The tips, a group per age, laid out like the parents' advice. */}
      <Section id={sections.tips} variant="row" paddingBlockEnd={0}>
        <Heading level={2}>{tipsTitle}</Heading>
      </Section>
      {ages.map(({ age, points }, i) => (
        <Section key={age} variant="split" paddingBlock={5}>
          <SplitText>
            <Heading level={3}>{age}</Heading>
          </SplitText>
          <SplitArt>
            <AdviceList
              points={points.map((point, j) => (
                <GlossedText key={j} text={point} locale={locale} />
              ))}
            />
          </SplitArt>
          {i < ages.length - 1 ? (
            <SplitBelow>
              <VStack paddingBlockStart={10}>
                <Divider variant="fold" />
              </VStack>
            </SplitBelow>
          ) : null}
        </Section>
      ))}

      {/* The page's one thing to do, on the door's own tint. */}
      <Section id={sections.quiz} variant="band-tint" paddingBlock={10} paddingInline={0}>
        <Section variant="split">
          <SplitText>
            <Heading level={2}>{quizTitle}</Heading>
            <Text color="secondary" as="p">
              {kids['interactive-desc']}
            </Text>
          </SplitText>
          <SplitArt>
            <Quiz
              messages={{
                questionLabel: quiz.questionLabel,
                remaining: quiz.remaining,
                // The copy draws its own arrow; the button has an icon.
                previous: quiz.previousButton.replace(/^←\s*/, ''),
                resultTitle: sentenceCase(quiz.resultTitle),
                tryAgain: sentenceCase(quiz.tryAgain),
                results: {
                  good: quiz.results.good.message,
                  average: quiz.results.average.message,
                  bad: quiz.results.bad.message,
                },
                help: quiz.help,
                helpLink: { label: components.header.siteName, href: `/${locale}${sosPath}` },
                questions: quiz.questions,
              }}
            />
          </SplitArt>
        </Section>
      </Section>

      {/* From the library, after the quiz: videos to watch, then books to
          read, two of each, each only once the library has some. Below desktop the
          cards go under the text, at full width. */}
      {shelfHas.videos ? (
        <Section id={sections.videos} variant="split-form">
          <SplitText>
            <Heading level={2}>{videosTitle}</Heading>
            <Text color="secondary" as="p">
              {kids['videos-desc']}
            </Text>
            <ViewMore
              href={`/${locale}/biblioteka#${shelf.videos}`}
              label={rest['view-more']}
              shelf={videosTitle}
            />
          </SplitText>
          <SplitArt>
            <VideoShelf
              audience="kids"
              locale={locale}
              messages={dictionary}
              limit={doorShelfSize}
            />
          </SplitArt>
        </Section>
      ) : null}
      {shelfHas.books ? (
        <Section id={sections.books} variant="split-form">
          <SplitText>
            <Heading level={2}>{booksTitle}</Heading>
            <Text color="secondary" as="p">
              {kids['ebookstore-desc']}
            </Text>
            <ViewMore
              href={`/${locale}/biblioteka#${shelf.books}`}
              label={rest['view-more']}
              shelf={booksTitle}
            />
          </SplitText>
          <SplitArt>
            <BookShelf locale={locale} messages={dictionary} limit={doorShelfSize} />
          </SplitArt>
        </Section>
      ) : null}
    </VStack>
  );
}
