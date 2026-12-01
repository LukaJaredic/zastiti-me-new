'use client';

import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { PlayIcon } from '@phosphor-icons/react';
import Image from 'next/image';
import { useState } from 'react';

/** A video frame: 16:9, the sheet's radius. */
const frame = {
  width: '100%',
  aspectRatio: '16 / 9',
  borderRadius: 'var(--radius-container)',
  overflow: 'hidden',
} as const;

/**
 * A video that plays on the page. Until it is tapped it is its thumbnail
 * (a file in the site, or plain paper without one) with a play
 * button: nothing is loaded from YouTube before the visitor asks for it,
 * and then only from youtube-nocookie.com.
 */
export function VideoCard({
  youtubeId,
  title,
  source,
  thumbnail,
  playLabel,
  demoLabel,
}: {
  youtubeId: string;
  title: string;
  source: string;
  thumbnail?: { src: string; width: number; height: number };
  /** "Pusti video: {title}", already filled in. */
  playLabel: string;
  demoLabel?: string;
}) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <VStack gap={3}>
      {isPlaying ? (
        <VStack style={frame}>
          {/* No Astryx component embeds a video; the frame is YouTube's own
              player, privacy-enhanced. */}
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            style={{ width: '100%', height: '100%', border: 0 }}
          />
        </VStack>
      ) : (
        <ClickableCard
          variant="answer"
          label={playLabel}
          onClick={() => setIsPlaying(true)}
          style={{
            ...frame,
            position: 'relative',
            backgroundColor: 'var(--color-background-muted)',
          }}
        >
          {thumbnail ? (
            <Image
              src={thumbnail.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 360px, (min-width: 600px) 50vw, 100vw"
              style={{ objectFit: 'cover' }}
            />
          ) : null}
          <VStack
            hAlign="center"
            vAlign="center"
            style={{ position: 'relative', width: '100%', height: '100%' }}
          >
            <VStack
              hAlign="center"
              vAlign="center"
              style={{
                width: 'calc(14 * var(--spacing-1))',
                height: 'calc(14 * var(--spacing-1))',
                borderRadius: '50%',
                backgroundColor: 'var(--color-background-card)',
                boxShadow: 'var(--shadow-cut)',
                color: 'var(--color-icon-accent)',
              }}
            >
              <PlayIcon aria-hidden weight="fill" size="1.5em" />
            </VStack>
          </VStack>
        </ClickableCard>
      )}
      <VStack gap={1}>
        <Text type="large" weight="semibold">
          {title}
        </Text>
        <Text type="supporting">
          {demoLabel ? (
            <Text type="inherit" weight="semibold" style={{ color: 'var(--color-text-accent)' }}>
              {`${demoLabel} · `}
            </Text>
          ) : null}
          {source}
        </Text>
      </VStack>
    </VStack>
  );
}
