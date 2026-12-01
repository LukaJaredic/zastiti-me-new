import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { HouseIcon } from '@phosphor-icons/react/dist/ssr';

import { sentenceCase } from '@/lib/text';

import { BackButton } from './BackButton';
import { Illustration } from './Illustration';
import { SplitArt, SplitText } from './Split';

/**
 * The 404 page's content (design canvas: 404), in one language: an inner
 * page's opening row, the words, the way home and the way back beside the
 * cut-paper child looking for the missing puzzle piece. The header and
 * footer around it come from the locale layout.
 */
export function NotFound({
  copy,
  homeHref,
}: {
  /** `home`: the menu's own label for the home page ("Početna", "Home"). */
  copy: { title: string; description: string; home: string; back: string };
  homeHref: string;
}) {
  return (
    <Section variant="split-lead-hero">
      <SplitText centred>
        <Text weight="semibold" color="accent">
          404
        </Text>
        <Heading level={1}>{sentenceCase(copy.title)}</Heading>
        <Text color="secondary" as="p">
          {copy.description}
        </Text>
        {/* Home is the main way on; back returns to where the visitor was. */}
        <HStack paddingBlockStart={2} gap={3} wrap="wrap">
          <Button
            variant="primary"
            size="lg"
            href={homeHref}
            label={copy.home}
            icon={<HouseIcon aria-hidden size="1.25em" />}
          />
          <BackButton label={copy.back} fallbackHref={homeHref} />
        </HStack>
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
  );
}
