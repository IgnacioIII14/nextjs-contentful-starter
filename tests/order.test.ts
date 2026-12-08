import { describe, expect, it } from 'vitest';
import { buildOrderMessage, checkOrder, type CartItem, type Zone } from '../src/lib/order';
import { formatCOP } from '../src/lib/format';

const zones: Zone[] = [
  { id: 'girardota', name: 'Girardota', municipalities: ['Girardota'], deliveryDays: ['jueves'], feeCOP: 5000, minOrderCOP: 40000 },
  { id: 'bello', name: 'Bello', municipalities: ['Bello'], deliveryDays: ['sábado'], feeCOP: null, minOrderCOP: null },
];
const items: CartItem[] = [{ sku: 'A', name: 'Pale Ale', priceCOP: 12000, qty: 2 }];

describe('checkOrder (zone and minimum order)', () => {
  it('rejects municipalities without delivery', () => {
    const r = checkOrder(items, zones, 'Rionegro');
    expect(r.ok).toBe(false);
    expect(r.zoneFound).toBe(false);
  });
  it('flags orders under the zone minimum', () => {
    const r = checkOrder(items, zones, 'girardota');
    expect(r.ok).toBe(false);
    expect(r.missingForMinimum).toBe(16000);
  });
  it('accepts orders at or above the minimum and adds the fee', () => {
    const r = checkOrder([{ ...items[0], qty: 4 }], zones, 'Girardota');
    expect(r.ok).toBe(true);
    expect(r.total).toBe(48000 + 5000);
  });
  it('never invents totals when prices are pending', () => {
    const r = checkOrder([{ sku: 'B', name: 'Nueva', priceCOP: null, qty: 1 }], zones, 'Bello');
    expect(r.hasPendingPrices).toBe(true);
    expect(r.total).toBeNull();
  });
  it('rejects empty orders', () => {
    expect(checkOrder([], zones, 'Girardota').ok).toBe(false);
  });
});

describe('buildOrderMessage', () => {
  it('lists items, municipality and the ID notice', () => {
    const msg = buildOrderMessage(items, 'Girardota', formatCOP, checkOrder(items, zones, 'Girardota'));
    expect(msg).toContain('2 x Pale Ale');
    expect(msg).toContain('Municipio de entrega: Girardota');
    expect(msg).toContain('documento');
  });
});
