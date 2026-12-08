/**
 * Shared handler for lead forms (Club, B2B, Maquila):
 * honeypot → Turnstile → validation → D1 insert → team email → WhatsApp link.
 */
import { validateB2B, validateClub, validateMaquila, type FormKind } from '../../src/lib/validation';
import type { Env } from './env';
import { escapeHtml, json, readBody, whatsappLink } from './http';
import { verifyTurnstile } from './turnstile';
import { sendEmail, teamRecipients } from './email';

type Ctx = { request: Request; env: Env; waitUntil: (p: Promise<unknown>) => void };
type Deps = { fetcher?: typeof fetch; now?: () => Date };

const LABELS: Record<FormKind, string> = { club: 'Nueva inscripción al Club', b2b: 'Nuevo lead B2B', maquila: 'Nueva solicitud de maquila' };

function row(fields: Record<string, unknown>) {
  return Object.entries(fields)
    .map(([k, v]) => `<tr><th align="left" style="padding:4px 12px 4px 0">${escapeHtml(k)}</th><td>${escapeHtml(String(v ?? ''))}</td></tr>`)
    .join('');
}

export async function handleLead(kind: FormKind, ctx: Ctx, deps: Deps = {}): Promise<Response> {
  const { request, env } = ctx;
  const fetcher = deps.fetcher ?? fetch;
  const now = (deps.now ?? (() => new Date()))();

  const raw = await readBody(request);
  if (!raw) return json({ ok: false, message: 'Solicitud inválida.' }, 400);

  // Honeypot: bots fill hidden fields. Pretend success, store nothing.
  if (typeof raw.website === 'string' && raw.website.trim() !== '') return json({ ok: true });

  const human = await verifyTurnstile(raw['cf-turnstile-response'], env.TURNSTILE_SECRET_KEY, request.headers.get('CF-Connecting-IP'), fetcher);
  if (!human) return json({ ok: false, message: 'No pudimos verificar que no eres un robot. Recarga la página e intenta de nuevo.' }, 403);

  const consentAt = now.toISOString();
  let fields: Record<string, unknown>;
  let stmt: D1PreparedStatement;
  let waMessage: string;

  if (kind === 'club') {
    const r = validateClub(raw, now);
    if (!r.ok) return json({ ok: false, errors: r.errors, message: 'Revisa los campos marcados.' }, 422);
    const d = r.data;
    fields = { Nombre: d.name, WhatsApp: d.whatsapp, Correo: d.email, Municipio: d.municipality, Nacimiento: d.birthdate, Fuente: d.source };
    stmt = env.DB.prepare(
      'INSERT INTO club_members (name, whatsapp, email, municipality, birthdate, source, consent_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET name=excluded.name, whatsapp=excluded.whatsapp, municipality=excluded.municipality, source=excluded.source, consent_at=excluded.consent_at',
    ).bind(d.name, d.whatsapp, d.email, d.municipality, d.birthdate, d.source, consentAt);
    waMessage = `Hola Quintanorte, soy ${d.name} y me acabo de unir al Club.`;
  } else if (kind === 'b2b') {
    const r = validateB2B(raw);
    if (!r.ok) return json({ ok: false, errors: r.errors, message: 'Revisa los campos marcados.' }, 422);
    const d = r.data;
    fields = { Negocio: d.businessName, Tipo: d.businessType, Contacto: d.contactName, WhatsApp: d.whatsapp, Correo: d.email, Municipio: d.municipality, Mensaje: d.message, Fuente: d.source };
    stmt = env.DB.prepare(
      'INSERT INTO b2b_leads (business_name, business_type, contact_name, whatsapp, email, municipality, message, source, consent_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(d.businessName, d.businessType, d.contactName, d.whatsapp, d.email, d.municipality, d.message, d.source, consentAt);
    waMessage = `Hola, tengo un negocio y quiero vender Quintanorte. Soy ${d.contactName} de ${d.businessName} (${d.municipality}).`;
  } else {
    const r = validateMaquila(raw);
    if (!r.ok) return json({ ok: false, errors: r.errors, message: 'Revisa los campos marcados.' }, 422);
    const d = r.data;
    fields = { Nombre: d.name, Empresa: d.company, WhatsApp: d.whatsapp, Correo: d.email, 'Litros/mes': d.volumeLiters, Formato: d.format, Mensaje: d.message, Fuente: d.source };
    stmt = env.DB.prepare(
      'INSERT INTO maquila_leads (name, company, whatsapp, email, volume_liters, format, message, source, consent_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(d.name, d.company, d.whatsapp, d.email, d.volumeLiters, d.format, d.message, d.source, consentAt);
    waMessage = `Hola, soy ${d.name} de ${d.company} y quiero cotizar una cerveza de la casa (${d.volumeLiters} L/mes).`;
  }

  try {
    await stmt.run();
  } catch (err) {
    console.error('[db error]', kind, err);
    return json({ ok: false, message: 'Tuvimos un problema guardando tus datos. Intenta de nuevo o escríbenos por WhatsApp.' }, 500);
  }

  const email = String(fields['Correo'] ?? '');
  ctx.waitUntil(
    sendEmail(
      env,
      {
        to: teamRecipients(env),
        subject: `${LABELS[kind]}: ${fields['Nombre'] ?? fields['Negocio']}`,
        html: `<h2>${LABELS[kind]}</h2><table>${row(fields)}</table><p>Autorización de datos: ${consentAt}</p>`,
        replyTo: email || undefined,
      },
      fetcher,
    ).catch((e) => console.error('[email error]', e)),
  );

  return json({ ok: true, whatsappUrl: whatsappLink(env.PUBLIC_WHATSAPP_NUMBER, waMessage) });
}
