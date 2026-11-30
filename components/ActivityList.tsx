import {ArrowRightIcon} from '@phosphor-icons/react/dist/ssr';
import {Card} from '@astryxdesign/core/Card';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {HStack} from '@astryxdesign/core/HStack';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';

export type ActivityRow = {
  slug: string;
  href: string;
  /** Already formatted for the page's language. */
  date: string;
  title: string;
  summary: string;
  /** The word that marks a made-up entry ("Demo"), or nothing. */
  demoLabel?: string;
};

/**
 * Activities on one sheet, newest first, one row each, split by hairlines:
 * the date, the title and one sentence, and an arrow to its own page. A
 * demo entry says so in words before its date, not by colour alone.
 */
export function ActivityList({items}: {items: ActivityRow[]}) {
  return (
    <Card variant="sheet-rows" padding={0}>
      <VStack as="ul" style={{margin: '-1px 0 0 0'}}>
        {items.map((item) => (
          <VStack as="li" key={item.slug}>
            <ClickableCard variant="cell" href={item.href} label={item.title} padding={5}>
              <HStack gap={5} vAlign="center" width="100%">
                <VStack gap={1} style={{flex: '1 1 auto', minWidth: 0}}>
                  <Text type="supporting">
                    {item.demoLabel ? (
                      <Text type="inherit" weight="semibold" style={{color: 'var(--color-text-accent)'}}>
                        {`${item.demoLabel} · `}
                      </Text>
                    ) : null}
                    {item.date}
                  </Text>
                  <Text type="large" weight="semibold" style={{color: 'inherit'}}>
                    {item.title}
                  </Text>
                  <Text color="secondary" as="p">
                    {item.summary}
                  </Text>
                </VStack>
                <ArrowRightIcon
                  aria-hidden
                  size="1.25em"
                  style={{flex: 'none', color: 'var(--color-icon-accent)'}}
                />
              </HStack>
            </ClickableCard>
          </VStack>
        ))}
      </VStack>
    </Card>
  );
}
