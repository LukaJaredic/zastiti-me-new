'use client';

import {TranslateIcon} from '@phosphor-icons/react';
import {VStack, HStack} from '@astryxdesign/core/Layout';
import {Divider} from '@astryxdesign/core/Divider';
import {SideNavItem} from '@astryxdesign/core/SideNav';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {ThemeToggle} from './ThemeToggle';
import {SheetScroll, TopSheet, type TopSheetContent} from './TopSheet';
import {sheetState} from './sheetState';
import {underlineSeed} from './siteNav';

export type MobileMenuContent = TopSheetContent & {
  navLabel: string;
  languageLabel: string;
  themeDarkLabel: string;
  themeLightLabel: string;
};

/**
 * The menu on phones and tablets (design system, MobileMenu), in the
 * header's paper sheet (TopSheet): under the sheet's own row and fold come
 * the main links, another fold, and the language and theme switches as
 * icons. Every link closes the sheet before navigating. On a screen too
 * short for it, all of it scrolls under the sheet's first row.
 *
 * Switching language keeps the menu open, like switching theme: the other
 * language's menu opens in place (`opensInPlace`, no slide; sheetState.carryTo).
 */
export function MobileMenu({
  id,
  isOpen,
  opensInPlace = false,
  onClose,
  home,
  sosHref,
  languageHref,
  links,
  content,
}: {
  id: string;
  isOpen: boolean;
  /** Open without sliding in: the menu was open before a language switch. */
  opensInPlace?: boolean;
  onClose: () => void;
  home: string;
  sosHref: string;
  languageHref: string;
  links: {label: string; href: string; isCurrent: boolean}[];
  content: MobileMenuContent;
}) {
  return (
    <TopSheet
      id={id}
      label={content.navLabel}
      isOpen={isOpen}
      opensInPlace={opensInPlace}
      onClose={onClose}
      home={home}
      sosHref={sosHref}
      content={content}
    >
      {(close) => (
        <SheetScroll>
          <VStack
            as="nav"
            aria-label={content.navLabel}
            gap={0.5}
            paddingInline={4}
            paddingBlock={3}
          >
            {links.map((l, i) => (
              <SideNavItem
                key={l.href}
                label={l.label}
                href={l.href}
                isSelected={l.isCurrent}
                size="lg"
                onClick={close}
                data-underline-seed={underlineSeed(i)}
              />
            ))}
          </VStack>
          <Divider variant="fold" />
          <HStack gap={10} hAlign="center" paddingBlockStart={3}>
            <Button
              label={content.languageLabel}
              variant="menu-setting"
              isIconOnly
              href={languageHref}
              icon={<Icon icon={TranslateIcon} />}
              onClick={() => sheetState.carryTo(languageHref)}
            />
            <ThemeToggle
              darkLabel={content.themeDarkLabel}
              lightLabel={content.themeLightLabel}
              variant="menu-setting"
            />
          </HStack>
        </SheetScroll>
      )}
    </TopSheet>
  );
}
