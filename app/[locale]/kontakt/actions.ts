'use server';

import { sendMail } from '@/lib/email';
import { contactMail, validateContact, type ContactState } from '@/lib/reports';

/**
 * The contact form's submit. Anyone can post here, so the form's own checks
 * count for nothing: everything is validated again, then mailed to the team.
 * Returns only what the form shows: which rules failed, or whether it went.
 */
export async function sendContactMessage(
  previous: ContactState,
  form: FormData,
): Promise<ContactState> {
  // The count comes back from the browser: trust it only as a number.
  const sent = Number.isInteger(previous?.sent) ? previous.sent : 0;

  const result = validateContact(form);
  if (!result.ok) return { status: 'invalid', sent, errors: result.errors };

  const { ok } = await sendMail(contactMail(result.data));
  return ok ? { status: 'sent', sent: sent + 1 } : { status: 'failed', sent };
}
