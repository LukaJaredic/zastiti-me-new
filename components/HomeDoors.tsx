'use client';

import {ViewTransition} from 'react';
import Image from 'next/image';
import {ArrowRightIcon} from '@phosphor-icons/react';
import {Section} from '@astryxdesign/core/Section';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {MediaTheme} from '@astryxdesign/core/theme';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Icon} from '@astryxdesign/core/Icon';
import {doorPictureSizes} from './DoorPicture';

export type Door = {
  audience: 'kids' | 'parents';
  title: string;
  description: string;
  action: string;
  href: string;
  image: string;
};

const variant = {kids: 'door-kids', parents: 'door-parents'} as const;

/**
 * The home page's two doors: Za djecu and Za roditelje. Side by side as
 * framed cards on wide screens, stacked edge to edge under 1024px (the
 * `doors` and `door-*` variants in the zastiti theme). Each whole card is
 * one link. On wide screens the text sits in the illustration's empty
 * corner (top-left for kids, top-right for parents); under 1024px text and
 * art sit side by side, the parents' door the other way round from the
 * kids', so the text never lands on the drawing.
 */
export function HomeDoors({doors}: {doors: Door[]}) {
  return (
    // The doors are one piece of the door transition: they step back as a
    // door opens and forward again on return (app/globals.css).
    <Section variant="doors" style={{viewTransitionName: 'home-doors'}}>
      {doors.map((d, i) => (
        <ClickableCard
          key={d.audience}
          href={d.href}
          label={`${d.title}: ${d.description}`}
          variant={variant[d.audience]}
          padding={0}
        >
          {/* The art spans the door. On wide screens it fills it and the text
              sits over its empty corner; below lg the theme puts the text in
              one column and sizes the art to the other side, fading it out
              under the text's edge (doorLayout in zastitiTheme.ts). Neither
              takes pointer events, so the whole door is one link.
              The art shares a transition name with the picture at the top of
              the door's page (DoorPicture), so it travels there and back.
              The second class marks the way back (a door's page to home),
              which has its own timing (app/globals.css). */}
          <ViewTransition
            name={`door-${d.audience}`}
            share="door-picture door-picture-returning"
            default="none"
          >
            <VStack
              style={{
                gridRow: '1',
                gridColumn: '1 / -1',
                justifySelf: 'var(--door-art-side)',
                width: 'var(--door-art-width)',
                position: 'relative',
                minHeight: '0',
                pointerEvents: 'none',
              }}
            >
              <Image
                src={d.image}
                alt=""
                fill
                // The first door is the LCP image on every width: preload it at
                // high priority. `priority` is deprecated in Next 16.
                preload={i === 0}
                fetchPriority={i === 0 ? 'high' : 'auto'}
                loading="eager"
                sizes={doorPictureSizes}
                style={{
                  objectFit: 'cover',
                  objectPosition: 'var(--door-art-position)',
                  maskImage: 'var(--door-art-mask)',
                }}
              />
            </VStack>
          </ViewTransition>
          {/* The illustrations are light in both modes: keep dark text. */}
          <MediaTheme mode="light">
            <VStack
              gap={3}
              padding={6}
              style={{
                gridRow: '1',
                gridColumn: 'var(--door-text-col)',
                alignSelf: 'var(--door-text-align)',
                justifySelf: 'var(--door-text-side)',
                width: 'var(--door-text-width)',
                alignItems: 'var(--door-text-items)',
                textAlign: 'var(--door-text-anchor)' as 'start',
                position: 'relative',
                minWidth: '0',
                pointerEvents: 'none',
                // The door's words are their own piece of the door
                // transition, so they stay in front of the picture as it
                // leaves instead of showing through from behind it.
                viewTransitionName: `door-words-${d.audience}`,
              }}
            >
              {/* Door titles never wrap ("Za / roditelje" splits the name);
                  a long title overflows instead. In the parents' right-aligned
                  block it overflows to the left, into the empty sky. */}
              <Heading
                level={2}
                type="display-2"
                weight="bold"
                style={{whiteSpace: 'nowrap'}}
              >
                {d.title}
              </Heading>
              {/* Over the art, the running text stays in the illustration's
                  empty left side; in its own column it fills the column. */}
              <VStack
                gap={3}
                maxWidth="var(--door-text-max)"
                style={{alignItems: 'var(--door-text-items)'}}
              >
                {/* Short blurbs balance their lines: the theme's site-wide
                    "pretty" wins over the textWrap prop (a later CSS layer),
                    so this is set inline. */}
                <Text style={{textWrap: 'balance'}}>{d.description}</Text>
                <HStack gap={2} vAlign="center">
                  <Text weight="semibold">{d.action}</Text>
                  <Icon icon={ArrowRightIcon} />
                </HStack>
              </VStack>
            </VStack>
          </MediaTheme>
        </ClickableCard>
      ))}
    </Section>
  );
}
