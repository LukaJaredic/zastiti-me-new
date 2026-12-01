import 'server-only';

/**
 * The one place mail leaves the site: Resend's REST API, called from the
 * server only (ARCHITECTURE.md, invariant 6). The key, the sender and the
 * recipient come from env vars and never reach the browser:
 *
 * - `RESEND_API_KEY`: the Resend key.
 * - `MAIL_TO`: who receives the forms' mail (the team).
 * - `MAIL_FROM`: the sender. Until the site's own domain is verified at
 *   Resend, its shared address `onboarding@resend.dev` is used, which can
 *   only deliver to the Resend account's own address.
 *
 * Without a key and a recipient nothing can be delivered, and the forms say
 * so instead of pretending to send.
 */

export type Mail = {
  subject: string;
  text: string;
  html: string;
  /** The sender's own address, so the team can answer with Reply. */
  replyTo?: string;
  attachments?: Attachment[];
};

export type Attachment = { filename: string; type: string; content: Uint8Array };

/**
 * Local testing only: `MAIL_DRY_RUN=1 npm run dev` accepts every mail and
 * drops it, so the forms can be tried end to end without sending. Ignored
 * in production builds, where a dropped report would be a lost report.
 */
const dryRun = process.env.NODE_ENV !== 'production' && process.env.MAIL_DRY_RUN === '1';

const apiKey = process.env.RESEND_API_KEY;
const to = process.env.MAIL_TO;
const from = process.env.MAIL_FROM || 'Zaštiti.me <onboarding@resend.dev>';

/** Whether a form's message can go anywhere. Pages read it at build time. */
export function canSendMail(): boolean {
  return dryRun || Boolean(apiKey && to);
}

export async function sendMail(mail: Mail): Promise<{ ok: boolean }> {
  if (dryRun) return { ok: true };
  if (!apiKey || !to) return { ok: false };

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        reply_to: mail.replyTo,
        attachments: mail.attachments?.map(({ filename, type, content }) => ({
          filename,
          content_type: type,
          content: Buffer.from(content).toString('base64'),
        })),
      }),
      // A send that hangs must not hold the visitor's form forever.
      signal: AbortSignal.timeout(20_000),
    });
    // Only the status is logged, never what was sent (invariant 7).
    if (!response.ok) console.error(`Resend refused a mail: HTTP ${response.status}`);
    return { ok: response.ok };
  } catch {
    console.error('Resend could not be reached');
    return { ok: false };
  }
}
