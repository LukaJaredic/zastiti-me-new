import 'server-only';

import type { Attachment, Mail } from './email';
import {
  reportOptions,
  type ReportOption,
  type ReportOptionGroup,
  type ReportOptionLabels,
} from './reportOptions';

/**
 * What people send us through the site's forms: validated, bounded and
 * escaped here before any of it reaches an email (ARCHITECTURE.md,
 * invariants 6 and 7). Nothing in this file logs what was sent.
 */

/** A field's failed rule. The form turns it into a sentence in its language. */
export type ContactErrors = {
  name?: 'min' | 'max';
  email?: 'invalid';
  message?: 'min' | 'max';
};

/**
 * What the contact action returns to the form. `sent` counts delivered
 * messages: the form clears its fields each time it goes up.
 */
export type ContactState = {
  status: 'idle' | 'invalid' | 'sent' | 'failed';
  sent: number;
  errors?: ContactErrors;
};

export type ContactMessage = { name: string; email: string; message: string };

/** The contact form's rules. Its error messages state the same limits. */
const contactRules = {
  name: { min: 2, max: 100 },
  // The longest address a mail server accepts.
  email: { max: 254 },
  message: { min: 10, max: 10_000 },
} as const;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Length as a person counts it: an emoji or an accented letter is one. */
function length(text: string): number {
  return [...text].length;
}

/** A form value as trimmed text; a file or a missing field is empty. */
function text(value: FormDataEntryValue | null): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function validateContact(
  form: FormData,
): { ok: true; data: ContactMessage } | { ok: false; errors: ContactErrors } {
  // A name is one line: a line break in it could forge mail headers.
  const name = text(form.get('name')).replace(/\s+/g, ' ');
  const email = text(form.get('email'));
  const message = text(form.get('message'));

  const errors: ContactErrors = {};
  if (length(name) < contactRules.name.min) errors.name = 'min';
  else if (length(name) > contactRules.name.max) errors.name = 'max';
  if (email.length > contactRules.email.max || !emailPattern.test(email)) {
    errors.email = 'invalid';
  }
  if (length(message) < contactRules.message.min) errors.message = 'min';
  else if (length(message) > contactRules.message.max) errors.message = 'max';

  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, data: { name, email, message } };
}

/** Text made safe to place inside HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * The email the team receives for a contact message. A reply goes straight
 * to the sender. The team reads Montenegrin, so the mail is in Montenegrin
 * whichever language the form was in.
 */
export function contactMail({ name, email, message }: ContactMessage): Mail {
  return {
    subject: `Poruka sa sajta: ${name}`,
    replyTo: email,
    text: `${name} <${email}>\n\n${message}`,
    html: [
      `<p><strong>${escapeHtml(name)}</strong> &lt;${escapeHtml(email)}&gt;</p>`,
      `<p style="white-space: pre-wrap">${escapeHtml(message)}</p>`,
    ].join('\n'),
  };
}

/* ------------------------------------------------------------- SOS reports */

/**
 * What a report may carry (ARCHITECTURE.md, invariant 7). The same numbers
 * are stated to the visitor under the upload, and next.config.ts raises the
 * Server Action body limit to just above them.
 */
export const reportLimits = {
  description: 10_000,
  name: 100,
  phone: 30,
  school: 150,
  files: 5,
  fileBytes: 10 * 1024 * 1024,
  /**
   * All pictures together. Resend takes a mail of at most 40 MB, and an
   * attachment grows by a third on the way, so 25 MB leaves room.
   */
  totalBytes: 25 * 1024 * 1024,
  /** Pictures only: screenshots and photos. */
  fileTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif'],
} as const;

export type ReportErrors = {
  /** Nothing was picked and nothing was written: there is no report. */
  report?: 'empty';
  description?: 'max';
  email?: 'invalid';
  files?: 'limits';
  /** The report names someone and the confirmation wasn't ticked. */
  consent?: 'required';
};

export type ReportState = {
  status: 'idle' | 'invalid' | 'sent' | 'failed';
  sent: number;
  errors?: ReportErrors;
};

/** A report as mailed. An optional answer that wasn't given is '' or absent. */
export type Report = {
  types: ReportOption<'types'>[];
  platforms: ReportOption<'platforms'>[];
  /** May be empty when a type was picked. */
  description: string;
  who?: ReportOption<'who'>;
  /** Empty when the reporter is the victim: theirs is in `contact`, if anywhere. */
  victimName: string;
  victimAge: string;
  victimSchool: string;
  perpetrator?: ReportOption<'perpetrator'>;
  /** Empty when the reporter says they don't know who it is. */
  perpetratorName: string;
  when?: ReportOption<'when'>;
  frequency?: ReportOption<'frequency'>;
  /** Absent on an anonymous report, whatever the fields held. */
  contact?: { name: string; email: string; phone: string };
  files: Attachment[];
};

/** Whether a picture may be attached. The form asks the same question. */
export function isAllowedFile(file: { type: string; size: number }): boolean {
  return (
    (reportLimits.fileTypes as readonly string[]).includes(file.type) &&
    file.size > 0 &&
    file.size <= reportLimits.fileBytes
  );
}

/** A file's name as one safe line: no path, no control characters. */
function safeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? '';
  const clean = base.replace(/[^\p{L}\p{N}._ -]/gu, '_').trim();
  return [...(clean || 'prilog')].slice(-80).join('');
}

/** One line of at most `max` characters. */
function line(value: FormDataEntryValue | null, max: number): string {
  return [...text(value).replace(/\s+/g, ' ')].slice(0, max).join('');
}

/** The options of a group that were picked, each once, in the form's order. */
function picked<G extends ReportOptionGroup>(form: FormData, group: G): ReportOption<G>[] {
  const sent = new Set(form.getAll(group));
  return reportOptions[group].filter((option) => sent.has(option));
}

/**
 * Three things can turn a report away: saying nothing at all, what could
 * not be mailed (too long a text, a broken reply address, pictures over
 * the limits), and naming someone without the confirmation. The optional
 * details never do: a choice we don't offer or an age that isn't one is
 * left out, and the report still goes.
 */
export async function validateReport(
  form: FormData,
): Promise<{ ok: true; data: Report } | { ok: false; errors: ReportErrors }> {
  const types = picked(form, 'types');
  const description = text(form.get('description'));
  const who = picked(form, 'who').at(0);
  const victimName = who === 'me' ? '' : line(form.get('victimName'), reportLimits.name);
  const victimAge = text(form.get('victimAge'));
  const victimSchool = line(form.get('victimSchool'), reportLimits.school);
  const perpetrator = picked(form, 'perpetrator').at(0);
  const perpetratorName =
    perpetrator === 'unknown' ? '' : line(form.get('perpetratorName'), reportLimits.name);
  const name = line(form.get('name'), reportLimits.name);
  const email = text(form.get('email'));
  const phone = line(form.get('phone'), reportLimits.phone);
  // An anonymous report carries no name, email or phone, even if the fields
  // were filled in before the visitor switched to anonymous.
  const contact =
    form.get('contact') === 'contact' && (name || email || phone)
      ? { name, email, phone }
      : undefined;
  // A browser sends one empty file when nothing was chosen.
  const uploads = form
    .getAll('files')
    .filter((entry): entry is File => typeof entry !== 'string' && entry.size > 0);

  const errors: ReportErrors = {};
  if (types.length === 0 && description.length === 0) errors.report = 'empty';
  if (length(description) > reportLimits.description) errors.description = 'max';
  // Contact details are optional, but an email that is given must be one.
  if (
    contact?.email &&
    (contact.email.length > contactRules.email.max || !emailPattern.test(contact.email))
  ) {
    errors.email = 'invalid';
  }
  if (
    uploads.length > reportLimits.files ||
    !uploads.every(isAllowedFile) ||
    uploads.reduce((total, file) => total + file.size, 0) > reportLimits.totalBytes
  ) {
    errors.files = 'limits';
  }
  // A report that names anyone (the reporter, the victim by name or school,
  // or whoever is doing it) is only taken with the confirmation ticked. An
  // age alone names nobody.
  const namesSomeone = Boolean(contact || victimName || victimSchool || perpetratorName);
  if (namesSomeone && form.get('consent') !== 'on') errors.consent = 'required';
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const files = await Promise.all(
    uploads.map(async (file) => ({
      filename: safeFilename(file.name),
      type: file.type,
      content: new Uint8Array(await file.arrayBuffer()),
    })),
  );
  return {
    ok: true,
    data: {
      types,
      platforms: picked(form, 'platforms'),
      description,
      who,
      victimName,
      victimAge: /^\d{1,2}$/.test(victimAge) ? victimAge : '',
      victimSchool,
      perpetrator,
      perpetratorName,
      when: picked(form, 'when').at(0),
      frequency: picked(form, 'frequency').at(0),
      contact,
      files,
    },
  };
}

/**
 * The email the team receives for a report, in Montenegrin whichever
 * language the form was in: the choices are named by `labels`, the
 * Montenegrin ones (the action reads them from the messages). Who sent it
 * comes first, then every answer that was given, one to a line, then the
 * description.
 */
export function reportMail(report: Report, labels: ReportOptionLabels): Mail {
  const { contact } = report;
  /** The Montenegrin names of a group's picked options. */
  const named = (group: ReportOptionGroup, options: readonly string[] | string | undefined) => {
    const names: Record<string, string> = labels[group];
    return [options ?? []]
      .flat()
      .map((option) => names[option])
      .join(', ');
  };
  /** The rows that have a value, each as a line. */
  const given = (rows: [label: string, value: string][]) =>
    rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  const sender = contact
    ? given([
        ['Ime', contact.name],
        ['E-pošta', contact.email],
        ['Telefon', contact.phone],
      ])
    : ['Anonimna prijava'];
  const answers = given([
    ['Šta se dešava', named('types', report.types)],
    ['Gdje', named('platforms', report.platforms)],
    ['Kome se dešava', named('who', report.who)],
    ['Ime i prezime te osobe', report.victimName],
    ['Godine', report.victimAge],
    ['Škola', report.victimSchool],
    ['Ko to radi', named('perpetrator', report.perpetrator)],
    ['Ime i prezime osobe koja to radi', report.perpetratorName],
    ['Kada', named('when', report.when)],
    ['Koliko često', named('frequency', report.frequency)],
  ]);
  const blocks = [sender, answers, [report.description || 'Bez opisa.']].filter(
    (block) => block.length > 0,
  );
  return {
    subject: contact?.name ? `Prijava nasilja: ${contact.name}` : 'Prijava nasilja',
    replyTo: contact?.email || undefined,
    text: blocks.map((block) => block.join('\n')).join('\n\n'),
    html: blocks
      .map((block) => `<p style="white-space: pre-wrap">${block.map(escapeHtml).join('<br>')}</p>`)
      .join('\n'),
    attachments: report.files,
  };
}
