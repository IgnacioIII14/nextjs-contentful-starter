/**
 * Form validation shared by the browser and the Pages Functions.
 * Messages are user-facing (Spanish). Pure functions: no DOM, no Workers APIs.
 */
export type FormKind = 'club' | 'b2b' | 'maquila';
export type Errors = Record<string, string>;
export type Result<T> = { ok: true; data: T } | { ok: false; errors: Errors };

export const LEGAL_AGE = 18;
export const BUSINESS_TYPES = ['bar', 'restaurante', 'tienda', 'evento', 'otro'] as const;
export const MAQUILA_FORMATS = ['barril', 'botella', 'lata', 'mixto'] as const;

type Raw = Record<string, unknown>;
const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const truthy = (v: unknown) => v === true || v === 'true' || v === 'on' || v === '1';

/** Normalizes Colombian mobile numbers to 57XXXXXXXXXX. Returns null if invalid. */
export function normalizeWhatsapp(input: string): string | null {
  let d = input.replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('57')) d = d.slice(2);
  return /^3\d{9}$/.test(d) ? `57${d}` : null;
}

export function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 160;
}

/** Age in full years at `today` for an ISO date (YYYY-MM-DD). Null if invalid. */
export function ageFrom(iso: string, today = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  let age = today.getUTCFullYear() - y;
  const beforeBirthday = today.getUTCMonth() < mo - 1 || (today.getUTCMonth() === mo - 1 && today.getUTCDate() < d);
  if (beforeBirthday) age--;
  return age >= 0 && age < 120 ? age : null;
}

export const cleanSource = (v: unknown) => str(v, 40).toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'web';

function common(raw: Raw, errors: Errors) {
  const whatsapp = normalizeWhatsapp(str(raw.whatsapp, 30));
  if (!whatsapp) errors.whatsapp = 'Escribe un número de celular colombiano válido, por ejemplo 300 123 4567.';
  if (!truthy(raw.consent)) errors.consent = 'Debes autorizar el tratamiento de tus datos para continuar.';
  return { whatsapp: whatsapp ?? '', source: cleanSource(raw.source) };
}

export type ClubData = { name: string; whatsapp: string; email: string; municipality: string; birthdate: string; source: string };
export function validateClub(raw: Raw, today = new Date()): Result<ClubData> {
  const errors: Errors = {};
  const name = str(raw.name, 120);
  const email = str(raw.email, 160).toLowerCase();
  const municipality = str(raw.municipality, 60);
  const birthdate = str(raw.birthdate, 10);
  if (name.length < 2) errors.name = 'Escribe tu nombre.';
  if (!isEmail(email)) errors.email = 'Escribe un correo válido.';
  if (!municipality) errors.municipality = 'Elige tu municipio.';
  const age = ageFrom(birthdate, today);
  if (age === null) errors.birthdate = 'Escribe tu fecha de nacimiento.';
  else if (age < LEGAL_AGE) errors.birthdate = `Debes ser mayor de ${LEGAL_AGE} años para unirte al Club.`;
  const c = common(raw, errors);
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: { name, email, municipality, birthdate, ...c } };
}

export type B2BData = { businessName: string; businessType: string; contactName: string; whatsapp: string; email: string; municipality: string; message: string; source: string };
export function validateB2B(raw: Raw): Result<B2BData> {
  const errors: Errors = {};
  const businessName = str(raw.businessName, 120);
  const businessType = str(raw.businessType, 20);
  const contactName = str(raw.contactName, 120);
  const email = str(raw.email, 160).toLowerCase();
  const municipality = str(raw.municipality, 60);
  const message = str(raw.message, 2000);
  if (businessName.length < 2) errors.businessName = 'Escribe el nombre del negocio.';
  if (!(BUSINESS_TYPES as readonly string[]).includes(businessType)) errors.businessType = 'Elige el tipo de negocio.';
  if (contactName.length < 2) errors.contactName = 'Escribe el nombre de contacto.';
  if (email && !isEmail(email)) errors.email = 'Escribe un correo válido o déjalo vacío.';
  if (!municipality) errors.municipality = 'Elige el municipio.';
  const c = common(raw, errors);
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: { businessName, businessType, contactName, email, municipality, message, ...c } };
}

export type MaquilaData = { name: string; company: string; whatsapp: string; email: string; volumeLiters: number; format: string; message: string; source: string };
export function validateMaquila(raw: Raw): Result<MaquilaData> {
  const errors: Errors = {};
  const name = str(raw.name, 120);
  const company = str(raw.company, 120);
  const email = str(raw.email, 160).toLowerCase();
  const volumeLiters = Number(str(raw.volumeLiters, 10).replace(',', '.'));
  const format = str(raw.format, 20);
  const message = str(raw.message, 2000);
  if (name.length < 2) errors.name = 'Escribe tu nombre.';
  if (company.length < 2) errors.company = 'Escribe el nombre de tu empresa o marca.';
  if (!isEmail(email)) errors.email = 'Escribe un correo válido.';
  if (!Number.isFinite(volumeLiters) || volumeLiters <= 0 || volumeLiters > 1_000_000) errors.volumeLiters = 'Escribe un volumen estimado en litros por mes.';
  if (!(MAQUILA_FORMATS as readonly string[]).includes(format)) errors.format = 'Elige el formato.';
  const c = common(raw, errors);
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: { name, company, email, volumeLiters, format, message, ...c } };
}

export const validators = { club: validateClub, b2b: validateB2B, maquila: validateMaquila } as const;
