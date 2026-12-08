/** Browser cart stored in localStorage. Emits `qn:cart` on every change. */
import { normalizeQty, type CartItem } from './order';

const KEY = 'qn_cart';

export function readCart(): CartItem[] {
  try {
    const items = JSON.parse(localStorage.getItem(KEY) || '[]') as CartItem[];
    return Array.isArray(items) ? items.filter((i) => i && i.sku && i.qty > 0) : [];
  } catch {
    return [];
  }
}

function write(items: CartItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
  document.dispatchEvent(new CustomEvent('qn:cart', { detail: items }));
}

export function addItem(item: Omit<CartItem, 'qty'>, qty = 1) {
  const items = readCart();
  const found = items.find((i) => i.sku === item.sku);
  if (found) found.qty = normalizeQty(found.qty + qty);
  else items.push({ ...item, qty: normalizeQty(qty) });
  write(items);
}

export function setQty(sku: string, qty: number) {
  const items = readCart()
    .map((i) => (i.sku === sku ? { ...i, qty: normalizeQty(qty) } : i))
    .filter((i) => i.qty > 0);
  write(items);
}

export function clearCart() {
  write([]);
}

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.qty, 0);
