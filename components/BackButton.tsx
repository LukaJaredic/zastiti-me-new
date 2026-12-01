'use client';

import { Button } from '@astryxdesign/core/Button';
import { ArrowUUpLeftIcon } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';

/**
 * One step back in the browser's history, like its own back button. Opened
 * with nothing behind it (a link from outside, a new tab), it goes to
 * `fallbackHref` instead, so the button never does nothing.
 */
export function BackButton({ label, fallbackHref }: { label: string; fallbackHref: string }) {
  const router = useRouter();
  return (
    <Button
      variant="secondary"
      size="lg"
      label={label}
      icon={<ArrowUUpLeftIcon aria-hidden size="1.25em" />}
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push(fallbackHref);
      }}
    />
  );
}
