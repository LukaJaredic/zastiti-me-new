import 'server-only';

import type { Attachment, Mail } from './email';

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
  files: 5,
  fileBytes: 4 * 1024 * 1024,
  /** Pictures only: screenshots and photos. */
  fileTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif'],
} as const;

export type ReportErrors = {
  description?: 'required' | 'max';
  email?: 'invalid';
  files?: 'limits';
};

export type ReportState = {
  status: 'idle' | 'invalid' | 'sent' | 'failed';
  sent: number;
  errors?: ReportErrors;
};

export type Report = {
  description: string;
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

export async function validateReport(
  form: FormData,
): Promise<{ ok: true; data: Report } | { ok: false; errors: ReportErrors }> {
  const description = text(form.get('description'));
  const wantsContact = form.get('contact') === 'contact';
  const name = [...text(form.get('name')).replace(/\s+/g, ' ')]
    .slice(0, reportLimits.name)
    .join('');
  const email = text(form.get('email'));
  const phone = text(form.get('phone')).replace(/\s+/g, ' ').slice(0, reportLimits.phone);
  // A browser sends one empty file when nothing was chosen.
  const uploads = form
    .getAll('files')
    .filter((entry): entry is File => typeof entry !== 'string' && entry.size > 0);

  const errors: ReportErrors = {};
  if (description.length === 0) errors.description = 'required';
  else if (length(description) > reportLimits.description) errors.description = 'max';
  // Contact details are optional, but an email that is given must be one.
  if (
    wantsContact &&
    email &&
    (email.length > contactRules.email.max || !emailPattern.test(email))
  ) {
    errors.email = 'invalid';
  }
  if (uploads.length > reportLimits.files || !uploads.every(isAllowedFile)) errors.files = 'limits';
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
      description,
      // An anonymous report carries no name, email or phone, even if the
      // fields were filled in before the visitor switched to anonymous.
      contact: wantsContact && (name || email || phone) ? { name, email, phone } : undefined,
      files,
    },
  };
}

/** The email the team receives for a report, in Montenegrin. */
export function reportMail({ description, contact, files }: Report): Mail {
  const who = contact
    ? [
        contact.name && `Ime: ${contact.name}`,
        contact.email && `E-pošta: ${contact.email}`,
        contact.phone && `Telefon: ${contact.phone}`,
      ].filter((line): line is string => Boolean(line))
    : ['Anonimna prijava'];
  return {
    subject: contact?.name ? `Prijava nasilja: ${contact.name}` : 'Prijava nasilja',
    replyTo: contact?.email || undefined,
    text: `${who.join('\n')}\n\n${description}`,
    html: [
      `<p>${who.map(escapeHtml).join('<br>')}</p>`,
      `<p style="white-space: pre-wrap">${escapeHtml(description)}</p>`,
    ].join('\n'),
    attachments: files,
  };
}
