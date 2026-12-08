import { getCollection } from 'astro:content';
import type { Zone } from './order';

/** Loads delivery zones from src/content/zones, sorted by `order`. */
export async function getZones(): Promise<Zone[]> {
  const entries = await getCollection('zones');
  return entries
    .sort((a, b) => a.data.order - b.data.order)
    .map((e) => ({
      id: e.id,
      name: e.data.name,
      municipalities: e.data.municipalities,
      deliveryDays: e.data.deliveryDays,
      feeCOP: e.data.feeCOP,
      minOrderCOP: e.data.minOrderCOP,
    }));
}
