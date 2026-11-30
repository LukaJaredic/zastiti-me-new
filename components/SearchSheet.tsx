'use client';

import {useEffect, useRef, useState, type RefObject} from 'react';
import {MagnifyingGlassIcon} from '@phosphor-icons/react';
import {Button} from '@astryxdesign/core/Button';
import {HStack} from '@astryxdesign/core/HStack';
import {Icon} from '@astryxdesign/core/Icon';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import type {Locale} from '@/lib/i18n';
import {findEntries, opening, type SearchEntry} from '@/lib/search';
import {EntryList} from './EntryList';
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
 * one field, which stays in place, and under it the best matches as links,
 * each saying what it is, scrolling when they don't fit.
 *
 * On phones and tablets the room above the keyboard is what there is, so
 * the sheet has no first row of its own there (TopSheet's `barOnPhones`):
 * it starts with the field, the close button beside it where the header
 * has its menu button. Dragging the results puts the keyboard away, and
 * on phones a result's title and text are a size smaller and two lines at
 * most each (data-search-results, app/globals.css). This is the one place SOS is out of sight, by the
 * owner's decision: it is back as soon as the search closes. It finds pages, their sections, the kids' questions, everything in
 * the library, the activities and the glossary (lib/searchIndex.ts), and
 * runs in the browser: nothing typed here is sent anywhere.
 *
 * Every opening is a new search (`key`): an empty field, focused. Nothing
 * is fetched or rendered before the first opening.
 *
 * The field is focused from here, after the dialog has opened, and not by
 * its own hasAutoFocus: that takes the focus while the field mounts, before
 * Dialog has noted which button opened it, and closing would then have no
 * button to give the focus back to.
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
  const [opening, setOpening] = useState(0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) setOpening(opening + 1);
  }

  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (isOpen) field.current?.focus();
  }, [isOpen]);

  return (
    <TopSheet
      id={id}
      label={content.label}
      isOpen={isOpen}
      focusesContent
      barOnPhones={false}
      onClose={onClose}
      home={home}
      sosHref={sosHref}
      content={content}
    >
      {(close) =>
        opening > 0 ? (
          <Search
            key={opening}
            field={field}
            locale={locale}
            content={content}
            onClose={close}
          />
        ) : null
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
  const asked = query.trim().length > 1;

  let status = '';
  if (index === 'failed') status = content.failed;
  else if (found.length > shown.length) {
    status = [
      content.found.replace('{count}', String(found.length)),
      content.more.replace('{shown}', String(shown.length)),
    ].join('. ');
  } else if (found.length > 0) status = content.found.replace('{count}', String(found.length));
  else if (asked && index) status = content.empty.replace('{query}', query.trim());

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
        {/* Only where the sheet has no first row (TopSheet's barOnPhones). */}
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
          <VStack ref={results} onClick={onClose} data-search-results="">
            {shown.length > 0 ? (
              <EntryList
                items={shown.map((entry) => ({
                  slug: entry.href,
                  href: entry.href,
                  meta: entry.kind,
                  title: entry.title,
                  summary: opening(entry.text),
                }))}
              />
            ) : null}
          </VStack>
        </VStack>
      </SheetScroll>
    </>
  );
}
