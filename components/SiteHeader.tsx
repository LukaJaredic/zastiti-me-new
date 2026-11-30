'use client';

import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {MagnifyingGlassIcon, TranslateIcon, WarningCircleIcon} from '@phosphor-icons/react';
import {TopNav, TopNavItem} from '@astryxdesign/core/TopNav';
import {HStack} from '@astryxdesign/core/HStack';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {locales, type Locale} from '@/lib/i18n';
import {Logo} from './Logo';
import {MobileMenu} from './MobileMenu';
import {SearchSheet, type SearchContent} from './SearchSheet';
import {sheetState, useSheetState} from './sheetState';
import {ThemeToggle} from './ThemeToggle';
import {
  isCurrentPath,
  phoneBarEnd,
  sosPath,
  underlineSeed,
  type NavLink,
} from './siteNav';

export type HeaderContent = {
  siteName: string;
  navLabel: string;
  closeMenuLabel: string;
  sosLabel: string;
  languageLabel: string;
  themeDarkLabel: string;
  themeLightLabel: string;
  searchLabel: string;
  search: Omit<SearchContent, 'siteName' | 'sosLabel'>;
  primary: NavLink[];
  menu: NavLink[];
};

const menuId = 'site-menu';
const searchId = 'site-search';

/**
 * The site header: the logo and five plain words on the left, read as one
 * line; on the right only buttons, the language and theme switches as one
 * group and, set apart on the far right, the one SOS button. Below 1024px
 * the bar keeps the logo, SOS and the menu button, which opens MobileMenu,
 * the paper sheet. The search button is in both bars and opens SearchSheet,
 * the same sheet, at every width.
 *
 * Both bars are always rendered and app/globals.css shows one of them by
 * width (data-site-header). A JavaScript media query can't run on the
 * server, so choosing in React sent phones the desktop bar first: two lines
 * tall, and the whole page jumped up 48px when it loaded. AppShell's own
 * mobile switch is off (layout.tsx) for the same reason.
 */
export function SiteHeader({
  locale,
  content,
}: {
  locale: Locale;
  content: HeaderContent;
}) {
  const pathname = usePathname();
  // The sheets' state is shared by both languages' headers (sheetState), so
  // a language switch from the menu arrives with the menu still open. Any
  // other change of page closes the open sheet.
  const sheet = useSheetState();
  useEffect(() => {
    sheetState.arrivedAt(pathname);
  }, [pathname]);
  const home = `/${locale}`;

  // The same page in the other language.
  const other = locales.find((l) => l !== locale) ?? locale;
  const languageHref = pathname.replace(/^\/(me|en)(?=\/|$)/, `/${other}`);
  const sosHref = `${home}${sosPath}`;

  const sos = (
    <Button
      label={content.sosLabel}
      variant="sos"
      size="lg"
      href={sosHref}
      icon={<Icon icon={WarningCircleIcon} />}
    />
  );

  const search = (
    <Button
      label={content.searchLabel}
      variant="ghost"
      size="lg"
      isIconOnly
      icon={<Icon icon={MagnifyingGlassIcon} />}
      onClick={() => sheetState.open('search')}
      aria-expanded={sheet.open === 'search'}
      aria-controls={searchId}
    />
  );

  return (
    <>
      <TopNav
        data-site-header="mobile"
        label={content.navLabel}
        heading={<Logo name={content.siteName} href={home} />}
        endContent={
          // Search sits before SOS, so SOS and the menu button stay where
          // the sheets' own first row repeats them. 4px between the buttons,
          // as between the desktop bar's icons, and the menu button hangs
          // its own margin over the column's edge (its glyph sits on the
          // edge). On phones under 380px the logo is a little smaller
          // (app/globals.css), which is what fits the four on one line.
          <HStack gap={1} vAlign="center" style={phoneBarEnd}>
            {search}
            {sos}
            <Button
              label={content.navLabel}
              variant="ghost"
              size="lg"
              isIconOnly
              icon={<Icon icon="menu" />}
              onClick={() => sheetState.open('menu')}
              aria-expanded={sheet.open === 'menu'}
              aria-controls={menuId}
            />
          </HStack>
        }
      />
      <MobileMenu
        id={menuId}
        isOpen={sheet.open === 'menu'}
        opensInPlace={sheet.opensInPlace}
        onClose={sheetState.close}
        home={home}
        sosHref={sosHref}
        languageHref={languageHref}
        links={content.menu.map(({label, path}) => {
          const href = `${home}${path}`;
          return {label, href, isCurrent: isCurrentPath(pathname, href)};
        })}
        content={{
          siteName: content.siteName,
          navLabel: content.navLabel,
          closeLabel: content.closeMenuLabel,
          sosLabel: content.sosLabel,
          languageLabel: content.languageLabel,
          themeDarkLabel: content.themeDarkLabel,
          themeLightLabel: content.themeLightLabel,
        }}
      />
      <SearchSheet
        id={searchId}
        isOpen={sheet.open === 'search'}
        onClose={sheetState.close}
        locale={locale}
        home={home}
        sosHref={sosHref}
        content={{
          siteName: content.siteName,
          sosLabel: content.sosLabel,
          ...content.search,
        }}
      />
      <TopNav
        data-site-header="desktop"
        label={content.navLabel}
        heading={<Logo name={content.siteName} href={home} />}
        startContent={
          // Centred in the room between the logo and the buttons, not in the
          // bar (TopNav's centerContent), so the words never crowd the buttons
          // at 1024px. The stretch comes from app/globals.css.
          <HStack hAlign="center" vAlign="center" data-site-nav-links="">
            {content.primary.map(({label, path}, i) => {
              const href = `${home}${path}`;
              return (
                <TopNavItem
                  key={path}
                  label={label}
                  href={href}
                  isSelected={isCurrentPath(pathname, href)}
                  data-underline-seed={underlineSeed(i)}
                />
              );
            })}
          </HStack>
        }
        endContent={
          // Search and the two settings sit together (4px apart), set 24px back
          // from SOS so they never read as part of it. SOS keeps the column's
          // right edge: the same place on every page and at every width,
          // beside the menu on phones. The centred nav words re-centre in the
          // room left, so this gap doesn't crowd them at 1024px.
          <HStack gap={6} vAlign="center">
            <HStack gap={1} vAlign="center">
              {search}
              <Button
                label={content.languageLabel}
                variant="ghost"
                size="lg"
                isIconOnly
                href={languageHref}
                icon={<Icon icon={TranslateIcon} />}
              />
              <ThemeToggle
                darkLabel={content.themeDarkLabel}
                lightLabel={content.themeLightLabel}
              />
            </HStack>
            {sos}
          </HStack>
        }
      />
    </>
  );
}
