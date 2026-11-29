import {ViewTransition} from 'react';
import Image from 'next/image';
import {Card} from '@astryxdesign/core/Card';

/**
 * A door's own illustration at the top of its page: the same picture as
 * on the home page's door, on the same ground. The two share a transition
 * name, so opening a door makes its picture travel from the door into the
 * page, and going back returns it (HomeDoors has the other half). The rest
 * of the door transition, what leaves first and what arrives last, is in
 * app/globals.css. Browsers without view transitions simply show the page.
 */
export function DoorPicture({
  audience,
  src,
  alt,
}: {
  audience: 'kids' | 'parents';
  src: string;
  alt: string;
}) {
  return (
    // `default="none"`: the picture moves only as half of the pair, not on
    // every other navigation. The second class marks the way in (home to
    // this page), where only this picture is drawn (app/globals.css).
    <ViewTransition
      name={`door-${audience}`}
      share="door-picture door-picture-arriving"
      default="none"
    >
      <Card
        variant={audience === 'kids' ? 'door-kids' : 'door-parents'}
        padding={0}
        style={{
          position: 'relative',
          aspectRatio: '4 / 5',
          overflow: 'hidden',
          borderRadius: 'var(--radius-page)',
          boxShadow: 'var(--shadow-cut)',
        }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          preload
          fetchPriority="high"
          loading="eager"
          // 5 of 12 columns on desktop, half on tablets, full width on phones.
          sizes="(min-width: 1024px) 460px, (min-width: 600px) 50vw, 100vw"
          style={{objectFit: 'cover'}}
        />
      </Card>
    </ViewTransition>
  );
}
