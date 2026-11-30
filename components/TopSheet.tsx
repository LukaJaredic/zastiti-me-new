'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {WarningCircleIcon} from '@phosphor-icons/react';
import {Dialog} from '@astryxdesign/core/Dialog';
import {Section} from '@astryxdesign/core/Section';
import {TopNav} from '@astryxdesign/core/TopNav';
import {HStack, VStack} from '@astryxdesign/core/Layout';
import {Divider} from '@astryxdesign/core/Divider';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {Logo} from './Logo';
import {phoneBarEnd} from './siteNav';

export type TopSheetContent = {
  siteName: string;
  sosLabel: string;
  closeLabel: string;
};

/**
 * The paper sheet the header's menu and search open in (design system,
 * MobileMenu): full width, cream, unfolding down from the top with a torn
 * bottom edge. Its first row repeats the header in place, then a fold; what
 * comes under the fold is the caller's. The theme caps the paper's height,
 * so the caller puts whatever may outgrow the screen in a SheetScroll.
 *
 * The first row is the header's own bar (TopNav), so the logo and SOS sit
 * exactly where the header has them at every width. The close button takes
 * the place of what was beside SOS: after it on phones (the menu button),
 * before it on desktop (the settings), so SOS never moves.
 *
 * `barOnPhones={false}` leaves that row out under 1024px, for the search:
 * with a phone's keyboard open every row counts, so there the sheet starts
 * with the caller's own row, which then has to carry a close button.
 *
 * It's a modal Dialog: Escape or a tap on the dimmed page closes it, and
 * focus returns to the button that opened it. On open, focus goes to the
 * sheet itself (data-autofocus), not to its first link: otherwise the
 * browser focuses the logo. From there it moves on to `focus`, if the
 * caller names something (the search field). Not the field's own
 * hasAutoFocus: that takes the focus while the field mounts, before Dialog
 * has noted which button opened it, and closing would then have no button
 * to give the focus back to.
 *
 * Dialog closes instantly, with no exit motion of its own. So every close
 * first marks the sheet closing (data-closing): it slides back up and the
 * dimmed page clears (app/globals.css), and only then is the dialog told to
 * close. With reduced motion it closes at once. The content gets that
 * `close` to call from its own links.
 *
 * With cacheComponents, Next keeps the page you left mounted but hidden (a
 * React Activity). A sheet left open there would stay a modal dialog,
 * unseen, and block every click on the new page. So whenever the sheet is
 * hidden or unmounted it closes its own native dialog.
 */
export function TopSheet({
  id,
  label,
  isOpen,
  opensInPlace = false,
  focus,
  barOnPhones = true,
  onClose,
  home,
  sosHref,
  content,
  children,
}: {
  id: string;
  /** The dialog's accessible name. */
  label: string;
  isOpen: boolean;
  /** Open without sliding in: the sheet was open before a language switch. */
  opensInPlace?: boolean;
  /** What takes the focus once the sheet is open, instead of the sheet. */
  focus?: RefObject<HTMLElement | null>;
  /** Repeat the header's row under 1024px too. Without it, the content brings its own close button. */
  barOnPhones?: boolean;
  onClose: () => void;
  home: string;
  sosHref: string;
  content: TopSheetContent;
  /** What goes under the fold; `close` closes the sheet with its motion. */
  children: (close: () => void) => ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isClosing, setClosing] = useState(false);

  // A fresh open never starts mid-close.
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) setClosing(false);
  }

  const requestClose = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onClose();
    else setClosing(true);
  };

  // Closing: wait out the 200ms slide-up in app/globals.css, then close.
  useEffect(() => {
    if (!isClosing) return;
    const timer = window.setTimeout(() => {
      setClosing(false);
      onClose();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [isClosing, onClose]);

  // After Dialog's own effect has opened the dialog and focused the sheet.
  useEffect(() => {
    if (isOpen) focus?.current?.focus();
  }, [isOpen, focus]);

  // Hidden or unmounted: close this page's native dialog so it can't block
  // the page now showing. The open state itself is shared (sheetState) and
  // may be carrying over to the other language, so it stays as it is.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  const closeButton = (
    <Button
      label={content.closeLabel}
      variant="ghost"
      size="lg"
      isIconOnly
      icon={<Icon icon="close" />}
      onClick={requestClose}
    />
  );

  return (
    <Dialog
      ref={dialogRef}
      id={id}
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) requestClose();
      }}
      data-closing={isClosing ? '' : undefined}
      data-in-place={opensInPlace ? '' : undefined}
      aria-label={label}
      variant="menu-sheet"
      width="100%"
      // The paper sets its own height limit (the theme); the frame only
      // must not be the smaller of the two (Dialog's default is 75dvh).
      maxHeight="100dvh"
      position={{top: 0, start: 0, end: 0}}
      padding={0}
    >
      <Section
        variant="menu-sheet"
        padding={0}
        paddingBlockEnd={8}
        tabIndex={-1}
        data-autofocus=""
      >
        {/* data-site-header="desktop": hidden under 1024px (app/globals.css). */}
        <VStack data-site-header={barOnPhones ? undefined : 'desktop'} style={{flex: 'none'}}>
          <TopNav
            label={content.siteName}
            heading={<Logo name={content.siteName} href={home} onClick={requestClose} />}
            endContent={
              <HStack gap={0} vAlign="center">
                {/* data-site-header: app/globals.css shows one by width. The
                    spacing is the header's: 24px before SOS on desktop, 4px
                    after it on phones, where the button hangs over the
                    column's edge. */}
                <HStack data-site-header="desktop" paddingInlineEnd={6}>
                  {closeButton}
                </HStack>
                <Button
                  label={content.sosLabel}
                  variant="sos"
                  size="lg"
                  href={sosHref}
                  icon={<Icon icon={WarningCircleIcon} />}
                  onClick={requestClose}
                />
                <HStack data-site-header="mobile" paddingInlineStart={1} style={phoneBarEnd}>
                  {closeButton}
                </HStack>
              </HStack>
            }
          />
          <Divider variant="fold" />
        </VStack>
        {children(requestClose)}
      </Section>
    </Dialog>
  );
}

/**
 * The part of a sheet that scrolls when the sheet would be taller than the
 * screen; what the caller puts before it (the search field) stays in place.
 * While there is more to scroll to, the paper at that edge casts a shadow
 * on the content, as if it went under it (data-more-above /
 * data-more-below, drawn in app/globals.css): cut-off content alone
 * doesn't say that it scrolls.
 *
 * `resetOn`: when this value changes, scroll back to the top (a new query
 * has new results).
 */
export function SheetScroll({children, resetOn}: {children: ReactNode; resetOn?: unknown}) {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({above: false, below: false});

  // Measured on scroll and whenever the room or the content changes size;
  // observing starts with a first measure.
  useEffect(() => {
    const box = scroller.current;
    if (!box || !content.current) return;
    const measure = () => {
      const above = box.scrollTop > 1;
      const below = box.scrollTop + box.clientHeight < box.scrollHeight - 1;
      setMore((was) => (was.above === above && was.below === below ? was : {above, below}));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(content.current);
    box.addEventListener('scroll', measure, {passive: true});
    return () => {
      observer.disconnect();
      box.removeEventListener('scroll', measure);
    };
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({top: 0});
  }, [resetOn]);

  return (
    <VStack
      data-sheet-scroll=""
      data-more-above={more.above ? '' : undefined}
      data-more-below={more.below ? '' : undefined}
      style={{position: 'relative', minHeight: 0}}
    >
      <VStack ref={scroller} style={{overflowY: 'auto', minHeight: 0}}>
        <VStack ref={content}>{children}</VStack>
      </VStack>
    </VStack>
  );
}
