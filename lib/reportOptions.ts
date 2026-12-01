/**
 * The choices a report offers, by the name each travels under. The form
 * shows them with the labels in `components.reportForm.options` (both
 * message files, keyed identically), and the server accepts nothing else
 * (lib/reports.ts). Plain constants: safe in client and server code.
 */
export const reportOptions = {
  /** What is happening. Several may be picked. */
  types: [
    'harassment',
    'insults',
    'threats',
    'intimate',
    'theft',
    'exposure',
    'discrimination',
    'other',
  ],
  /** Where it is happening. Several may be picked. */
  platforms: [
    'instagram',
    'tiktok',
    'snapchat',
    'viber',
    'whatsapp',
    'facebook',
    'telegram',
    'discord',
    'youtube',
    'x',
    'games',
    'other',
  ],
  /** Who it is happening to, as the reporter sees them. */
  who: ['me', 'child', 'student', 'friend', 'other'],
  /** Who is doing it: what they are to the victim. A name is a field of its own. */
  perpetrator: ['classmate', 'friend', 'adult', 'online', 'unknown'],
  when: ['today', 'thisWeek', 'lastWeek', 'earlier'],
  frequency: ['once', 'repeated', 'ongoing'],
} as const;

export type ReportOptionGroup = keyof typeof reportOptions;

export type ReportOption<G extends ReportOptionGroup> = (typeof reportOptions)[G][number];

/** A label for every option of every group, in one language. */
export type ReportOptionLabels = {
  [G in ReportOptionGroup]: Record<ReportOption<G>, string>;
};
