import {ArrowUpRightIcon, BookOpenTextIcon} from '@phosphor-icons/react/dist/ssr';
import {Button} from '@astryxdesign/core/Button';
import {HStack} from '@astryxdesign/core/HStack';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';

/**
 * A book for kids: its cover (a paper slip with a book until there is a
 * cover file), the title, who made it, and a link that opens it in a new
 * tab, as the parents' publications do. Nothing is downloaded.
 */
export function BookCard({
  title,
  source,
  url,
  readLabel,
  demoLabel,
}: {
  title: string;
  source: string;
  url: string;
  readLabel: string;
  demoLabel?: string;
}) {
  return (
    <VStack gap={3}>
      <VStack
        aria-hidden
        hAlign="center"
        vAlign="center"
        style={{
          width: '100%',
          aspectRatio: '3 / 4',
          borderRadius: 'var(--radius-inner)',
          backgroundColor: 'var(--color-background-muted)',
          color: 'var(--color-icon-secondary)',
        }}
      >
        <BookOpenTextIcon size="2.5em" />
      </VStack>
      <VStack gap={1}>
        <Text type="large" weight="semibold">
          {title}
        </Text>
        <Text type="supporting">
          {demoLabel ? (
            <Text type="inherit" weight="semibold" style={{color: 'var(--color-text-accent)'}}>
              {`${demoLabel} · `}
            </Text>
          ) : null}
          {source}
        </Text>
      </VStack>
      <HStack>
        <Button
          variant="secondary"
          href={url}
          target="_blank"
          label={readLabel}
          aria-label={`${readLabel}: ${title}`}
          icon={<ArrowUpRightIcon aria-hidden size="1.25em" />}
        />
      </HStack>
    </VStack>
  );
}
