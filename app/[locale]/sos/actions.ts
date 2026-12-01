'use server';

import { sendMail } from '@/lib/email';
import { getMessages } from '@/lib/messages';
import { reportMail, validateReport, type ReportState } from '@/lib/reports';

/**
 * The SOS form's submit. Anyone can post here, so the form's own checks
 * count for nothing: the choices, the text, the contact details and every picture are
 * validated again, then mailed to the team. An anonymous report is mailed
 * without name, email or phone. Returns only what the form shows: which
 * rules failed, or whether it went. Nothing about a report is logged.
 */
export async function sendReport(previous: ReportState, form: FormData): Promise<ReportState> {
  // The count comes back from the browser: trust it only as a number.
  const sent = Number.isInteger(previous?.sent) ? previous.sent : 0;

  const result = await validateReport(form);
  if (!result.ok) return { status: 'invalid', sent, errors: result.errors };

  // The team reads Montenegrin: the choices are named in it in the mail.
  const { components } = await getMessages('me');
  const { ok } = await sendMail(reportMail(result.data, components.reportForm.options));
  return ok ? { status: 'sent', sent: sent + 1 } : { status: 'failed', sent };
}
