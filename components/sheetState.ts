'use client';

import { useSyncExternalStore } from 'react';

/**
 * Which of the header's sheets is open (the menu or the search), shared by
 * every SiteHeader. One value, so the two can never be open together.
 *
 * Each language has its own layout, so switching language shows the other
 * language's header (a fresh one, or the one Next kept hidden from an earlier
 * visit). A switch from the menu should leave the menu open, like the theme
 * switch, so the state lives here, outside any one header: the language icon
 * calls `carryTo(href)`, and the header that shows that page finds the menu
 * still open. Every other change of page closes whichever sheet is open.
 */
export type Sheet = 'menu' | 'search';

type SheetState = {
  open: Sheet | null;
  /** Opened by a language switch: appear in place, without sliding in. */
  opensInPlace: boolean;
  /** The page a language switch is heading to; arriving there keeps it open. */
  keepOpenOn: string | null;
};

const closed: SheetState = { open: null, opensInPlace: false, keepOpenOn: null };
let state = closed;
const listeners = new Set<() => void>();

function set(next: SheetState) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const sheetState = {
  open: (sheet: Sheet) => set({ open: sheet, opensInPlace: false, keepOpenOn: null }),
  close: () => set(closed),
  /** A language switch from the menu: stay open on arrival at `href`. */
  carryTo: (href: string) => set({ open: 'menu', opensInPlace: true, keepOpenOn: href }),
  /**
   * A header showed `pathname`: close, unless a language switch led here.
   * While Next swaps pages, both the outgoing and the incoming header may
   * report the new path, so the marker isn't used up on arrival: it lasts
   * while you stay on that page and goes when the sheet closes or you move.
   */
  arrivedAt: (pathname: string) => {
    if (!state.open || state.keepOpenOn === pathname) return;
    set(closed);
  },
};

/** The sheets' state; closed on the server and while hydrating. */
export function useSheetState(): SheetState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => closed,
  );
}
