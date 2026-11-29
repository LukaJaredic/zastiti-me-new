import {Fragment, type ReactNode} from 'react';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';

/**
 * An answer from the approved copy, which arrives as a little HTML:
 * paragraphs, bullet lists and bold words, nothing else. It is read into
 * the site's own text components rather than injected as markup, so it
 * takes the theme and can carry nothing but those three things.
 */
export function Answer({html}: {html: string}) {
  const blocks = [...html.matchAll(/<(p|ul)\b[^>]*>([\s\S]*?)<\/\1>/g)];
  return (
    <VStack gap={2}>
      {blocks.map(([, tag, inner], i) =>
        tag === 'p' ? (
          <Text key={i} color="secondary" as="p">
            {inline(inner)}
          </Text>
        ) : (
          <VStack key={i} as="ul" gap={1} style={{margin: 0, paddingInlineStart: 'var(--spacing-5)'}}>
            {[...inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, item], j) => (
              <VStack as="li" key={j} style={{display: 'list-item'}}>
                <Text color="secondary">{inline(item)}</Text>
              </VStack>
            ))}
          </VStack>
        ),
      )}
    </VStack>
  );
}

/** Text with its <strong> words in ink and semibold; any other tag is dropped. */
function inline(text: string): ReactNode {
  return text.split(/(<strong>[\s\S]*?<\/strong>)/g).map((part, i) => {
    const strong = part.match(/^<strong>([\s\S]*?)<\/strong>$/);
    return strong ? (
      <Text key={i} as="span" weight="semibold" color="primary">
        {strong[1].replace(/<[^>]+>/g, '')}
      </Text>
    ) : (
      <Fragment key={i}>{part.replace(/<[^>]+>/g, '')}</Fragment>
    );
  });
}
