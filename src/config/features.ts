/**
 * Feature flags by project phase.
 * Phase 1 is communication and positioning only: no prices, no cart, no ordering.
 * Phase 2 (online sales with Wompi) turns `shop` on — and needs explicit approval.
 */
export const features = {
  /** Prices, cart, "add to order", delivery page and Product offers in structured data. */
  shop: false,
} as const;
