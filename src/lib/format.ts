const cop = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/** Formats an integer COP amount (taxes included), e.g. 12000 → "$ 12.000". */
export function formatCOP(value: number): string {
  return cop.format(value).replace(/ /g, ' ');
}

const dateFmt = new Intl.DateTimeFormat('es-CO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Bogota',
});
const timeFmt = new Intl.DateTimeFormat('es-CO', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Bogota',
});

export const formatDate = (d: Date) => dateFmt.format(d);
export const formatTime = (d: Date) => timeFmt.format(d);
export const dayNum = (d: Date) =>
  new Intl.DateTimeFormat('es-CO', { day: '2-digit', timeZone: 'America/Bogota' }).format(d);
export const monthShort = (d: Date) =>
  new Intl.DateTimeFormat('es-CO', { month: 'short', timeZone: 'America/Bogota' })
    .format(d)
    .replace('.', '');

/** True when a string still contains a [[PENDIENTE…]] marker. */
export const isPending = (v: unknown) => typeof v === 'string' && v.includes('[[PENDIENTE');

/** Alcohol by volume in Colombian format: 7.5 → "7,5 %". */
export const formatAbv = (abv: number) => `${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(abv)}\u00a0%`;
