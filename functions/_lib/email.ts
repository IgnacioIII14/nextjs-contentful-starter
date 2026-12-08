import type { Env } from './env';

export type Email = { to: string[]; subject: string; html: string; replyTo?: string };

/**
 * Sends an email through Resend (HTTP API, works on Workers).
 * When RESEND_API_KEY or recipients are missing, the email is logged and skipped
 * so forms keep working in development.
 */
export async function sendEmail(env: Env, email: Email, fetcher: typeof fetch = fetch): Promise<boolean> {
  const to = email.to.filter(Boolean);
  if (!env.RESEND_API_KEY || to.length === 0) {
    console.log('[email skipped]', email.subject, to);
    return false;
  }
  const res = await fetcher('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.EMAIL_FROM ?? 'Quintanorte <onboarding@resend.dev>',
      to,
      subject: email.subject,
      html: email.html,
      reply_to: email.replyTo,
    }),
  });
  if (!res.ok) console.error('[email error]', res.status, await res.text());
  return res.ok;
}

export const teamRecipients = (env: Env) => (env.EMAIL_TEAM ?? '').split(',').map((s) => s.trim()).filter(Boolean);
