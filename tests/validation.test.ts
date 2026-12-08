import { describe, expect, it } from 'vitest';
import { ageFrom, normalizeWhatsapp, validateB2B, validateClub, validateMaquila } from '../src/lib/validation';

const today = new Date('2026-12-08T12:00:00Z');
const club = { name: 'Ana Pérez', whatsapp: '300 123 4567', email: 'ana@example.com', municipality: 'Girardota', birthdate: '1995-05-20', consent: true };

describe('normalizeWhatsapp', () => {
  it('accepts Colombian mobiles with or without prefix', () => {
    expect(normalizeWhatsapp('300 123 4567')).toBe('573001234567');
    expect(normalizeWhatsapp('+57 300-123-4567')).toBe('573001234567');
  });
  it('rejects landlines and short numbers', () => {
    expect(normalizeWhatsapp('6041234567')).toBeNull();
    expect(normalizeWhatsapp('300123')).toBeNull();
  });
});

describe('ageFrom', () => {
  it('counts birthdays correctly', () => {
    expect(ageFrom('2008-12-08', today)).toBe(18);
    expect(ageFrom('2008-12-09', today)).toBe(17);
  });
  it('rejects impossible dates', () => {
    expect(ageFrom('2000-02-31', today)).toBeNull();
    expect(ageFrom('hola', today)).toBeNull();
  });
});

describe('validateClub', () => {
  it('accepts a valid adult with consent', () => {
    const r = validateClub({ ...club, source: 'QR-Feria' }, today);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toMatchObject({ whatsapp: '573001234567', source: 'qr-feria' });
  });
  it('rejects minors with a clear Spanish message', () => {
    const r = validateClub({ ...club, birthdate: '2010-01-01' }, today);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.birthdate).toContain('mayor de 18');
  });
  it('requires explicit consent (unchecked by default)', () => {
    const r = validateClub({ ...club, consent: false }, today);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.consent).toBeTruthy();
  });
});

describe('validateB2B / validateMaquila', () => {
  it('validates business type and optional email', () => {
    const base = { businessName: 'Bar El Parque', businessType: 'bar', contactName: 'Luis', whatsapp: '3001234567', municipality: 'Bello', consent: 'on' };
    expect(validateB2B(base).ok).toBe(true);
    expect(validateB2B({ ...base, businessType: 'casino' }).ok).toBe(false);
    expect(validateB2B({ ...base, email: 'no-es-correo' }).ok).toBe(false);
  });
  it('requires a positive monthly volume', () => {
    const base = { name: 'Sara', company: 'Restaurante X', whatsapp: '3101234567', email: 's@x.co', volumeLiters: '200', format: 'barril', consent: true };
    expect(validateMaquila(base).ok).toBe(true);
    expect(validateMaquila({ ...base, volumeLiters: '0' }).ok).toBe(false);
  });
});
