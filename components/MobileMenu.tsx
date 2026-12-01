'use client';

import { Button } from '@astryxdesign/core/Button';
import { Divider } from '@astryxdesign/core/Divider';
import { Icon } from '@astryxdesign/core/Icon';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { SideNavItem } from '@astryxdesign/core/SideNav';
import { TopNav } from '@astryxdesign/core/TopNav';
import { TranslateIcon, WarningCircleIcon } from '@phosphor-icons/react';

import { Logo } from './Logo';
import { sheetState } from './sheetState';
import { glyphOnEdge, underlineSeed } from './siteNav';
import { ThemeToggle } from './ThemeToggle';
import { SheetScroll, TopSheet } from './TopSheet';

export type MobileMenuContent = {
  siteName: string;
  navLabel: string;
  closeLabel: string;
  sosLabel: string;
  languageLabel: string;
  themeDarkLabel: string;
  themeLightLabel: string;
};

/**
 * The menu on phones and tablets (design system, MobileMenu), in the
 * header's paper sheet (TopSheet). Its first row repeats the header in
 * place: the header's own bar (TopNav), so the logo and SOS sit exactly
 * where the header has them, with the menu button turned into a close
 * button. Then a fold, the main links, another fold, and the language and
 * theme switches as icons. Every link closes the sheet before navigating.
 * On a screen too short for it, what is under the first row scrolls.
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
  links: { label: string; href: string; isCurrent: boolean }[];
  content: MobileMenuContent;
}) {
  return (
    <TopSheet
      id={id}
      label={content.navLabel}
      isOpen={isOpen}
      opensInPlace={opensInPlace}
      onClose={onClose}
    >
      {(close) => (
        <>
          <TopNav
            label={content.siteName}
            style={{ flex: 'none' }}
            heading={<Logo name={content.siteName} href={home} onClick={close} />}
            endContent={
              // The same spacing as the header's phone bar (SiteHeader).
              <HStack gap={1} vAlign="center" style={glyphOnEdge}>
                <Button
                  label={content.sosLabel}
                  variant="sos"
                  size="lg"
                  href={sosHref}
                  icon={<Icon icon={WarningCircleIcon} />}
                  onClick={close}
                />
                <Button
                  label={content.closeLabel}
                  variant="ghost"
                  size="lg"
                  isIconOnly
                  icon={<Icon icon="close" />}
                  onClick={close}
                />
              </HStack>
            }
          />
          <Divider variant="fold" style={{ flex: 'none' }} />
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
        </>
      )}
    </TopSheet>
  );
}
