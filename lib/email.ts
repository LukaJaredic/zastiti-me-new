import 'server-only';

/**
 * The one place mail leaves the site. No provider is chosen yet
 * (ARCHITECTURE.md, open decisions), so nothing can be delivered: forms
 * show that they are not working yet instead of pretending to send.
 * When the provider is chosen, its call goes in `sendMail`, with the
 * recipient and the API key read from env vars here, server-side only.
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
 * drops it, so the forms can be tried end to end. Ignored in production
 * builds, where a dropped report would be a lost report.
 */
const dryRun = process.env.NODE_ENV !== 'production' && process.env.MAIL_DRY_RUN === '1';

/** Whether a form's message can go anywhere. Pages read it at build time. */
export function canSendMail(): boolean {
  return dryRun;
}

export async function sendMail(mail: Mail): Promise<{ ok: boolean }> {
  // `mail` is unused until the provider's call lands here.
  void mail;
  return { ok: dryRun };
}
