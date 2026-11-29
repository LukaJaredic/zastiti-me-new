import 'server-only';
import type {Mail} from './email';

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

export type ContactMessage = {name: string; email: string; message: string};

/** The contact form's rules. Its error messages state the same limits. */
const contactRules = {
  name: {min: 2, max: 100},
  // The longest address a mail server accepts.
  email: {max: 254},
  message: {min: 10, max: 10_000},
} as const;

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
): {ok: true; data: ContactMessage} | {ok: false; errors: ContactErrors} {
  // A name is one line: a line break in it could forge mail headers.
  const name = text(form.get('name')).replace(/\s+/g, ' ');
  const email = text(form.get('email'));
  const message = text(form.get('message'));

  const errors: ContactErrors = {};
  if (length(name) < contactRules.name.min) errors.name = 'min';
  else if (length(name) > contactRules.name.max) errors.name = 'max';
  if (email.length > contactRules.email.max || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'invalid';
  }
  if (length(message) < contactRules.message.min) errors.message = 'min';
  else if (length(message) > contactRules.message.max) errors.message = 'max';

  return Object.keys(errors).length > 0
    ? {ok: false, errors}
    : {ok: true, data: {name, email, message}};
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
export function contactMail({name, email, message}: ContactMessage): Mail {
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
