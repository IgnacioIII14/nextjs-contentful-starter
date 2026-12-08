/** Cloudflare's documented test secrets: always pass / always fail. Checked offline. */
const TEST_PASS = '1x0000000000000000000000000000000AA';
const TEST_FAIL = '2x0000000000000000000000000000000AA';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Verifies a Turnstile token server-side. Fails closed when not configured. */
export async function verifyTurnstile(
  token: unknown,
  secret: string | undefined,
  ip: string | null,
  fetcher: typeof fetch = fetch,
): Promise<boolean> {
  if (secret === TEST_PASS) return true; // local development
  if (!secret || secret === TEST_FAIL || typeof token !== 'string' || !token) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const res = await fetcher(VERIFY_URL, { method: 'POST', body });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
