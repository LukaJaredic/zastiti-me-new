import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { Fragment, type ReactNode } from 'react';

import type { Locale } from '@/lib/i18n';

/**
 * An answer from the approved copy, which arrives as a little HTML:
 * paragraphs, bullet lists, bold words and links, nothing else. It is read
 * into the site's own text components rather than injected as markup, so it
 * takes the theme and can carry nothing but those four things.
 *
 * A link to a page of ours is written without the language (`/sos`) and
 * gets the reader's; a link elsewhere opens in a new tab.
 */
export function Answer({ html, locale }: { html: string; locale: Locale }) {
  const blocks = [...html.matchAll(/<(p|ul)\b[^>]*>([\s\S]*?)<\/\1>/g)];
  return (
    <VStack gap={2}>
      {blocks.map(([, tag, inner], i) =>
        tag === 'p' ? (
          <Text key={i} color="secondary" as="p">
            {inline(inner, locale)}
          </Text>
        ) : (
          <List key={i} listStyle="disc" density="compact" edge="flush">
            {[...inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, item], j) => (
              <ListItem key={j} label={<Text color="secondary">{inline(item, locale)}</Text>} />
            ))}
          </List>
        ),
      )}
    </VStack>
  );
}

const withoutTags = (text: string) => text.replace(/<[^>]+>/g, '');

/**
 * Text with its <strong> words in ink and semibold and its <a href> words as
 * links; any other tag is dropped.
 */
function inline(text: string, locale: Locale): ReactNode {
  return text
    .split(/(<strong>[\s\S]*?<\/strong>|<a\s+href="[^"]*">[\s\S]*?<\/a>)/g)
    .map((part, i) => {
      const strong = part.match(/^<strong>([\s\S]*?)<\/strong>$/);
      if (strong) {
        return (
          <Text key={i} as="span" weight="semibold" color="primary">
            {withoutTags(strong[1])}
          </Text>
        );
      }
      const link = part.match(/^<a\s+href="([^"]*)">([\s\S]*?)<\/a>$/);
      if (link) {
        const [, href, words] = link;
        return href.startsWith('/') ? (
          <Link key={i} href={`/${locale}${href}`}>
            {withoutTags(words)}
          </Link>
        ) : (
          <Link key={i} href={href} target="_blank" rel="noopener noreferrer">
            {withoutTags(words)}
          </Link>
        );
      }
      return <Fragment key={i}>{withoutTags(part)}</Fragment>;
    });
}
