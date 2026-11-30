'use client';

import {useEffect, useRef, useState, type RefObject} from 'react';
import {ArrowRightIcon, MagnifyingGlassIcon} from '@phosphor-icons/react';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {HStack} from '@astryxdesign/core/HStack';
import {Icon} from '@astryxdesign/core/Icon';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import type {Locale} from '@/lib/i18n';
import {findEntries, type SearchEntry} from '@/lib/search';
import {SheetScroll, TopSheet, type TopSheetContent} from './TopSheet';
import {phoneBarEnd} from './siteNav';

export type SearchContent = TopSheetContent & {
  label: string;
  placeholder: string;
  found: string;
  more: string;
  empty: string;
  failed: string;
};

/** The reading column, centred in the sheet: the field and the results share it. */
const column = {maxWidth: '38rem', marginInline: 'auto'} as const;

/** The best matches only: a longer list is a reason to type another word. */
const maxShown = 8;

/**
 * A language's index (/<locale>/search.json), fetched once, the first time
 * the search opens. A failed fetch is forgotten, so the next opening tries
 * again.
 */
const indexes = new Map<Locale, Promise<SearchEntry[]>>();

function loadIndex(locale: Locale): Promise<SearchEntry[]> {
  let index = indexes.get(locale);
  if (!index) {
    index = fetch(`/${locale}/search.json`).then((response) => {
      if (!response.ok) throw new Error(`search.json: ${response.status}`);
      return response.json();
    });
    index.catch(() => indexes.delete(locale));
    indexes.set(locale, index);
  }
  return index;
}

/**
 * The site search, in the header's paper sheet (TopSheet) at every width:
 * a field that stays in place, and under it the best matches as links,
 * scrolling when they don't fit. It finds pages, their sections, the kids'
 * questions, everything in the library, the activities and the glossary
 * (lib/searchIndex.ts), and runs in the browser: nothing typed here is sent
 * anywhere.
 *
 * Under 1024px the sheet has no first row of its own (`barOnPhones`): it
 * starts with the field, the close button beside it where the header has
 * its menu button, which leaves the room above a phone's keyboard to the
 * results. That makes this the one place SOS is out of sight, by the
 * owner's decision; it is back as soon as the search closes.
 *
 * The search only exists while the sheet is open, so every opening starts
 * with an empty field, which takes the focus.
 */
export function SearchSheet({
  id,
  isOpen,
  onClose,
  locale,
  home,
  sosHref,
  content,
}: {
  id: string;
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  home: string;
  sosHref: string;
  content: SearchContent;
}) {
  const field = useRef<HTMLInputElement>(null);

  return (
    <TopSheet
      id={id}
      label={content.label}
      isOpen={isOpen}
      focus={field}
      barOnPhones={false}
      onClose={onClose}
      home={home}
      sosHref={sosHref}
      content={content}
    >
      {(close) =>
        isOpen ? <Search field={field} locale={locale} content={content} onClose={close} /> : null
      }
    </TopSheet>
  );
}

function Search({
  field,
  locale,
  content,
  onClose,
}: {
  field: RefObject<HTMLInputElement | null>;
  locale: Locale;
  content: SearchContent;
  /** Close the sheet: the close button, or a result was chosen. */
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState<SearchEntry[] | 'failed' | null>(null);
  const results = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isCurrent = true;
    loadIndex(locale).then(
      (entries) => isCurrent && setIndex(entries),
      () => isCurrent && setIndex('failed'),
    );
    return () => {
      isCurrent = false;
    };
  }, [locale]);

  const found = Array.isArray(index) ? findEntries(index, query) : [];
  const shown = found.slice(0, maxShown);

  let status = '';
  if (index === 'failed') {
    status = content.failed;
  } else if (found.length > 0) {
    status = content.found.replace('{count}', String(found.length));
    if (found.length > shown.length) {
      status += `. ${content.more.replace('{shown}', String(shown.length))}`;
    }
  } else if (index && query.trim().length > 1) {
    status = content.empty.replace('{query}', query.trim());
  }

  return (
    <>
      {/* As tall as the header's bar, so on phones the close button sits
          where the menu button was. */}
      <HStack
        gap={1}
        vAlign="center"
        minHeight="72px"
        paddingInline={6}
        paddingBlock={2}
        width="100%"
        style={{...column, flex: 'none'}}
      >
        <TextInput
          ref={field}
          type="search"
          label={content.label}
          isLabelHidden
          placeholder={content.placeholder}
          size="lg"
          value={query}
          onChange={setQuery}
          // Enter moves to the first result: on a phone that also puts the
          // keyboard away, so the results can be seen.
          onEnter={() => results.current?.querySelector('a')?.focus()}
          startIcon={MagnifyingGlassIcon}
          hasClear
          enterKeyHint="search"
          autoComplete="off"
          hasAutoCorrect={false}
          width="100%"
        />
        {/* Only where the sheet has no first row to close it from
            (data-site-header: app/globals.css shows it under 1024px). */}
        <HStack data-site-header="mobile" style={{...phoneBarEnd, flex: 'none'}}>
          <Button
            label={content.closeLabel}
            variant="ghost"
            size="lg"
            isIconOnly
            icon={<Icon icon="close" />}
            onClick={onClose}
          />
        </HStack>
      </HStack>
      <SheetScroll resetOn={query}>
        {/* Dragging the results puts a phone's keyboard away, as apps do:
            the whole sheet is then theirs. The field stays in reach. */}
        <VStack
          gap={4}
          paddingInline={6}
          paddingBlockEnd={2}
          width="100%"
          style={column}
          onTouchMove={() => field.current?.blur()}
        >
          <Text color="secondary" role="status">
            {status}
          </Text>
          {/* Every result is a link, so a click anywhere in here (or Enter
              on a result) has chosen one. */}
          <VStack ref={results} onClick={onClose}>
            {shown.length > 0 ? <Results entries={shown} /> : null}
          </VStack>
        </VStack>
      </SheetScroll>
    </>
  );
}

/**
 * The results on one sheet, a row each: what the result is, with the arrow
 * on the same line so the words below have the row's full width, then the
 * title and the start of its text, two lines at most each. Short rows, so
 * that several fit above a phone's keyboard. The row is a link, named by
 * its title.
 */
function Results({entries}: {entries: SearchEntry[]}) {
  return (
    <Card variant="sheet-rows" padding={0}>
      {/* -1px: the first row's hairline tucks under the sheet's edge. */}
      <VStack as="ul" style={{margin: '-1px 0 0 0'}}>
        {entries.map((entry) => (
          <VStack as="li" key={entry.href}>
            <ClickableCard variant="cell" href={entry.href} label={entry.title} padding={5}>
              <VStack gap={1} width="100%">
                <HStack gap={3} hAlign="between" vAlign="center">
                  <Text type="supporting">{entry.kind}</Text>
                  <ArrowRightIcon
                    aria-hidden
                    size="1rem"
                    style={{flex: 'none', color: 'var(--color-icon-accent)'}}
                  />
                </HStack>
                <Text
                  weight="semibold"
                  maxLines={2}
                  hasTruncateTooltip={false}
                  style={{color: 'inherit'}}
                >
                  {entry.title}
                </Text>
                <Text type="supporting" color="secondary" maxLines={2} hasTruncateTooltip={false}>
                  {entry.text}
                </Text>
              </VStack>
            </ClickableCard>
          </VStack>
        ))}
      </VStack>
    </Card>
  );
}
