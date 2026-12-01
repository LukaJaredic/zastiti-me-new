import {Text} from '@astryxdesign/core/Text';
import {GlossedText} from './GlossedText';
import type {Locale} from '@/lib/i18n';

/** A sentence the copy gives in pieces, with its key words set apart. */
export type Marked = {part1?: string; highlight: string; part2?: string};

/**
 * The pieces as one sentence, the key words in ink and semibold: the
 * parents' advice and the kids' tips. Every piece may carry glossary marks
 * ([[words|slug]]), which become popovers.
 */
export function MarkedText({text, locale}: {text: Marked; locale: Locale}) {
  return (
    <>
      {text.part1 ? (
        <>
          <GlossedText text={text.part1} locale={locale} />{' '}
        </>
      ) : null}
      <Text as="span" weight="semibold" color="primary">
        <GlossedText text={text.highlight} locale={locale} />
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
