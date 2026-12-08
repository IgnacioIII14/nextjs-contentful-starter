/**
 * Consent-aware analytics (GA4 + Meta Pixel). Nothing is loaded until the
 * visitor accepts cookies. Use `track()` for business events.
 */
export type Consent = { analytics: boolean; marketing: boolean; ts: number };
export type QnEvent =
  | 'click_whatsapp'
  | 'join_club'
  | 'b2b_lead'
  | 'maquila_lead'
  | 'add_to_cart'
  | 'begin_checkout'
  | 'purchase';

const KEY = 'qn_consent';
const GA4_ID = import.meta.env.PUBLIC_GA4_ID as string | undefined;
const PIXEL_ID = import.meta.env.PUBLIC_META_PIXEL_ID as string | undefined;

/** GA4 event → Meta standard event. */
const META_MAP: Record<QnEvent, string> = {
  click_whatsapp: 'Contact',
  join_club: 'CompleteRegistration',
  b2b_lead: 'Lead',
  maquila_lead: 'Lead',
  add_to_cart: 'AddToCart',
  begin_checkout: 'InitiateCheckout',
  purchase: 'Purchase',
};

type W = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown; callMethod?: (...a: unknown[]) => void };
  _fbq?: unknown;
};
const w = (typeof window !== 'undefined' ? window : undefined) as W | undefined;

export function getConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Consent) : null;
  } catch {
    return null;
  }
}

export function saveConsent(c: Omit<Consent, 'ts'>): Consent {
  const value = { ...c, ts: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {}
  applyConsent(value);
  return value;
}

function addScript(src: string) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadGA4() {
  if (!w || !GA4_ID || w.gtag) return;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  w.gtag('js', new Date());
  w.gtag('config', GA4_ID, { anonymize_ip: true });
  addScript(`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`);
}

function loadPixel() {
  if (!w || !PIXEL_ID || w.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue!.push(args);
  } as NonNullable<W['fbq']>;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.push = fbq;
  w.fbq = fbq;
  w._fbq = fbq;
  addScript('https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');
}

export function applyConsent(c: Consent | null) {
  if (!c || !w) return;
  if (c.analytics) loadGA4();
  w.gtag?.('consent', 'update', { analytics_storage: c.analytics ? 'granted' : 'denied' });
  if (c.marketing) loadPixel();
  else w.fbq?.('consent', 'revoke');
  const ads = c.marketing ? 'granted' : 'denied';
  w.gtag?.('consent', 'update', { ad_storage: ads, ad_user_data: ads, ad_personalization: ads });
}

export function track(event: QnEvent, params: Record<string, unknown> = {}) {
  if (!w) return;
  w.gtag?.('event', event, params);
  w.fbq?.('track', META_MAP[event], params);
}
