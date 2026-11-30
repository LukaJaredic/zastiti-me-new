/**
 * The site search: what an entry is and how a query finds it. Plain
 * functions, safe in the browser, where the search runs: the query never
 * leaves the device. The entries themselves are built from content/ by
 * lib/searchIndex.ts.
 */

/** One thing the search can find. */
export type SearchEntry = {
  /** Where it opens. Unique, so it is also the entry's key. */
  href: string;
  /** What it is, in the page's language: "Vodič", "Video", or the page a section is on. */
  kind: string;
  title: string;
  /** The text under the title; a result shows its opening(). */
  text: string;
  /** Searched but never shown: an article's text, other words for the same thing. */
  more?: string;
};

/**
 * Folds text for matching, so a phone keyboard without š, č, ć, ž or đ
 * still finds the word: lower case, no accents, đ and dj as d.
 */
export function fold(text: string): string {
  return text
    .toLocaleLowerCase('sr-Latn')
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/dj/g, 'd');
}

/** Folded words with single spaces between them, punctuation gone. */
function words(text: string): string {
  return fold(text).replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * A query word without its last vowel (or plural s), so one form of a word
 * finds the others: "nasilje" also finds "nasilja" and "nasiljem",
 * "prijava" finds "prijavi", "videos" finds "video". Short words stay whole.
 */
function stem(word: string): string {
  return word.length > 3 ? word.replace(/[aeious]$/, '') : word;
}

/** The start of a long text, cut between words: the line a result shows. */
export function opening(text: string, length = 120): string {
  if (text.length <= length) return text;
  return `${text.slice(0, text.lastIndexOf(' ', length))}…`;
}

/** How much one query word counts, by where it was found. */
const points = {titleWord: 8, title: 6, text: 3, more: 1};

function score(entry: SearchEntry, query: string[]): number {
  // The leading space lets " word" mean "a word that starts with".
  const title = ` ${words(entry.title)}`;
  const text = words(entry.text);
  const more = words(`${entry.kind} ${entry.more ?? ''}`);
  let total = 0;
  for (const word of query) {
    if (title.includes(` ${word}`)) total += points.titleWord;
    else if (title.includes(word)) total += points.title;
    else if (text.includes(word)) total += points.text;
    else if (more.includes(word)) total += points.more;
    else return 0;
  }
  return total;
}

/**
 * The entries a query finds, best first. Every word of the query has to be
 * in the entry; a word in the title counts most, then in the line under it,
 * then in the text that isn't shown. Equal matches keep the index's order.
 */
export function findEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const wanted = words(query)
    .split(' ')
    .filter((word) => word.length > 1)
    .map(stem);
  if (wanted.length === 0) return [];
  return entries
    .map((entry) => ({entry, score: score(entry, wanted)}))
    .filter((found) => found.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((found) => found.entry);
}
