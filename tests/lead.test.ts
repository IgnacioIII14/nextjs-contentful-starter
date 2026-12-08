import { describe, expect, it, vi } from 'vitest';
import { handleLead } from '../functions/_lib/lead';
import type { Env } from '../functions/_lib/env';

function fakeDb() {
  const calls: { sql: string; args: unknown[] }[] = [];
  const db = {
    prepare: (sql: string) => ({
      bind: (...args: unknown[]) => ({ run: async () => (calls.push({ sql, args }), { success: true }) }),
    }),
  } as unknown as D1Database;
  return { db, calls };
}

function fetcher(turnstileOk: boolean) {
  return vi.fn(async (url: string | URL | Request) => {
    if (String(url).includes('turnstile')) return new Response(JSON.stringify({ success: turnstileOk }));
    return new Response('{}', { status: 200 }); // Resend
  }) as unknown as typeof fetch;
}

const body = { name: 'Ana', whatsapp: '3001234567', email: 'ana@example.com', municipality: 'Girardota', birthdate: '1990-01-01', consent: true, source: 'feria', 'cf-turnstile-response': 'tok' };
const req = (data: unknown) => new Request('https://x/api/club', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });

describe('handleLead', () => {
  it('stores a valid lead, emails the team and returns a WhatsApp link', async () => {
    const { db, calls } = fakeDb();
    const f = fetcher(true);
    const waits: Promise<unknown>[] = [];
    const env: Env = { DB: db, TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'k', EMAIL_TEAM: 'equipo@example.com', PUBLIC_WHATSAPP_NUMBER: '573000000000' };
    const res = await handleLead('club', { request: req(body), env, waitUntil: (p) => waits.push(p) }, { fetcher: f });
    await Promise.all(waits);
    const json = (await res.json()) as { ok: boolean; whatsappUrl: string };
    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.whatsappUrl).toContain('wa.me/573000000000');
    expect(calls[0].sql).toContain('INSERT INTO club_members');
    expect(calls[0].args).toContain('feria');
    expect((f as unknown as { mock: { calls: unknown[][] } }).mock.calls.some((c) => String(c[0]).includes('resend'))).toBe(true);
  });

  it('rejects requests that fail Turnstile', async () => {
    const { db, calls } = fakeDb();
    const res = await handleLead('club', { request: req(body), env: { DB: db, TURNSTILE_SECRET_KEY: 's' }, waitUntil: () => {} }, { fetcher: fetcher(false) });
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it('returns field errors in Spanish (server-side validation)', async () => {
    const { db } = fakeDb();
    const res = await handleLead('club', { request: req({ ...body, birthdate: '2015-01-01' }), env: { DB: db, TURNSTILE_SECRET_KEY: 's' }, waitUntil: () => {} }, { fetcher: fetcher(true) });
    const json = (await res.json()) as { errors: Record<string, string> };
    expect(res.status).toBe(422);
    expect(json.errors.birthdate).toContain('mayor de 18');
  });

  it('silently drops honeypot submissions', async () => {
    const { db, calls } = fakeDb();
    const res = await handleLead('b2b', { request: req({ ...body, website: 'spam.com' }), env: { DB: db }, waitUntil: () => {} }, { fetcher: fetcher(true) });
    expect(res.status).toBe(200);
    expect(calls).toHaveLength(0);
  });
});

describe('verifyTurnstile', async () => {
  const { verifyTurnstile } = await import('../functions/_lib/turnstile');
  it('fails closed without a secret or token', async () => {
    expect(await verifyTurnstile('tok', undefined, null)).toBe(false);
    expect(await verifyTurnstile('', 's', null)).toBe(false);
  });
  it('honours Cloudflare test secrets offline', async () => {
    const never = vi.fn() as unknown as typeof fetch;
    expect(await verifyTurnstile('tok', '1x0000000000000000000000000000000AA', null, never)).toBe(true);
    expect(await verifyTurnstile('tok', '2x0000000000000000000000000000000AA', null, never)).toBe(false);
  });
});
