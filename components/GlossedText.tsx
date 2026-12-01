import {Fragment} from 'react';
import type {ReactNode} from 'react';
import type {Locale} from '@/lib/i18n';
import {getDictionary} from '@/app/[locale]/dictionaries';
import {glossaryEntry, hasGlossary} from '@/content/glossary';
import {GlossaryTerm} from './GlossaryTerm';
import {glossaryPath} from './siteNav';

/** `[[words as they stand|slug]]`: see content/glossary.ts. */
const MARK = /\[\[([^\]|]+)\|([a-z0-9-]+)\]\]/g;

/** `**key words**`: the words a sentence stresses. */
const STRONG = /\*\*(.+?)\*\*/g;

/**
 * The key words of a sentence: semibold, in ink rather than the running
 * text's grey. A native strong, so the stress is in the markup too, not
 * only in the weight.
 */
const strongStyle = {
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--color-text-primary)',
} as const;

/**
 * Running text with its hand-marked parts made real: `**key words**`
 * become a strong (the parents' advice, the kids' tips), and glossary
 * terms (`[[words|slug]]`) become popovers, also inside the key words. A
 * glossary mark whose slug has no entry, or no definition in this
 * language, is left as its plain words, so a text never shows the
 * brackets. Where the glossary has its page, the popover links to the
 * term there.
 */
export async function GlossedText({text, locale}: {text: string; locale: Locale}) {
  const {glossary: messages} = await getDictionary();
  const page = hasGlossary(locale) ? `/${locale}${glossaryPath}` : null;

  /** One run of text, with its glossary marks as popovers. */
  const glossed = (run: string, keyBase: number): ReactNode[] => {
    const parts: ReactNode[] = [];
    let last = 0;
    for (const match of run.matchAll(MARK)) {
      const [mark, words, slug] = match;
      parts.push(run.slice(last, match.index));
      last = match.index + mark.length;

      const entry = glossaryEntry(slug);
      const term = entry?.term[locale];
      const definition = entry?.definition[locale];
      parts.push(
        term && definition ? (
          <GlossaryTerm
            key={keyBase + match.index}
            term={term}
            definition={definition}
            more={page ? {href: `${page}#${slug}`, label: messages.allTerms} : undefined}
          >
            {words}
          </GlossaryTerm>
        ) : (
          words
        ),
      );
    }
    parts.push(run.slice(last));
    return parts;
  };

  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(STRONG)) {
    parts.push(...glossed(text.slice(last, match.index), last));
    parts.push(
      <strong key={`strong-${match.index}`} style={strongStyle}>
        {glossed(match[1], match.index + 2)}
      </strong>,
    );
    last = match.index + match[0].length;
  }
  parts.push(...glossed(text.slice(last), last));

  return <Fragment>{parts}</Fragment>;
}
