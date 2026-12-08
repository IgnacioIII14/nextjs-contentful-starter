/**
 * Pure order logic shared by the browser cart and the server (Pages Functions).
 * Amounts are integer COP with taxes included. `null` = value still pending.
 */
import { formatCOP } from './format';

export type CartItem = {
  sku: string;
  name: string;
  variant?: string;
  priceCOP: number | null;
  qty: number;
};

export type Zone = {
  id: string;
  name: string;
  municipalities: string[];
  deliveryDays: string[];
  feeCOP: number | null;
  minOrderCOP: number | null;
};

export type OrderCheck = {
  subtotal: number;
  fee: number | null;
  total: number | null;
  /** True when some item or the zone fee has no confirmed price yet. */
  hasPendingPrices: boolean;
  /** COP missing to reach the zone minimum (0 when reached or unknown). */
  missingForMinimum: number;
  zoneFound: boolean;
  ok: boolean;
  errors: string[];
};

export const MAX_QTY = 99;

export function normalizeQty(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.min(MAX_QTY, Math.max(0, Math.floor(qty)));
}

export function subtotalOf(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + (i.priceCOP ?? 0) * i.qty, 0);
}

export function findZone(zones: Zone[], municipality: string): Zone | undefined {
  const m = municipality.trim().toLowerCase();
  return zones.find((z) => z.municipalities.some((x) => x.toLowerCase() === m));
}

/** Validates zone coverage and minimum order. Used by cart and checkout. */
export function checkOrder(items: CartItem[], zones: Zone[], municipality: string): OrderCheck {
  const errors: string[] = [];
  const valid = items.filter((i) => i.qty > 0);
  if (valid.length === 0) errors.push('Tu pedido está vacío.');

  const zone = findZone(zones, municipality);
  if (!zone) errors.push(`Por ahora no hacemos domicilios en ${municipality || 'ese municipio'}.`);

  const subtotal = subtotalOf(valid);
  const hasPendingPrices = valid.some((i) => i.priceCOP === null) || (zone ? zone.feeCOP === null : false);
  const fee = zone ? zone.feeCOP : null;

  let missingForMinimum = 0;
  if (zone?.minOrderCOP != null && subtotal < zone.minOrderCOP) {
    missingForMinimum = zone.minOrderCOP - subtotal;
    errors.push(`El pedido mínimo para ${zone.name} es mayor. Te faltan ${formatCOP(missingForMinimum)}.`);
  }

  return {
    subtotal,
    fee,
    total: hasPendingPrices || fee === null ? null : subtotal + fee,
    hasPendingPrices,
    missingForMinimum,
    zoneFound: !!zone,
    ok: errors.length === 0,
    errors,
  };
}

/** Builds the WhatsApp order message (phase 1 "cart to WhatsApp"). */
export function buildOrderMessage(
  items: CartItem[],
  municipality: string,
  fmt: (n: number) => string,
  check?: OrderCheck,
): string {
  const lines = items
    .filter((i) => i.qty > 0)
    .map((i) => {
      const price = i.priceCOP === null ? 'precio por confirmar' : fmt(i.priceCOP * i.qty);
      return `• ${i.qty} x ${i.name}${i.variant ? ` (${i.variant})` : ''}: ${price}`;
    });
  const out = ['Hola Quintanorte, quiero hacer este pedido:', '', ...lines, ''];
  out.push(`Municipio de entrega: ${municipality || 'por definir'}`);
  if (check && !check.hasPendingPrices && check.total !== null) {
    out.push(`Subtotal: ${fmt(check.subtotal)}`, `Domicilio: ${fmt(check.fee ?? 0)}`, `Total: ${fmt(check.total)}`);
  } else {
    out.push(`Subtotal: ${fmt(check?.subtotal ?? subtotalOf(items))} (por confirmar)`);
  }
  out.push('', 'Soy mayor de 18 años y presentaré mi documento al recibir.');
  return out.join('\n');
}
