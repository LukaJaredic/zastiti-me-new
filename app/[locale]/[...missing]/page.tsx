import {Suspense} from 'react';
import {notFound} from 'next/navigation';

/**
 * Any address under /me or /en that no page answers: hand it to the
 * locale's not-found page, so the 404 has the site's header, footer and
 * language. Without this route Next would send it to app/global-not-found.
 *
 * The address is URL data, so it is read inside Suspense, and only then is
 * notFound() called: the route's shared shell (built ahead, for every
 * address) stays free of it and builds.
 */
type Props = {params: Promise<{missing: string[]}>};

// The layout's header and footer read the address to mark the current link;
// an unknown address is only known at request time, so this route may block.
export const instant = false;

export default function Missing({params}: Props) {
  return (
    <Suspense fallback={null}>
      <Gone params={params} />
    </Suspense>
  );
}

async function Gone({params}: Props) {
  await params;
  notFound();
  return null;
}
