/** schema.org JSON-LD builders. Pending values ([[PENDIENTE]] / null) are omitted, never published. */
import type { CollectionEntry } from 'astro:content';
import { site } from '../config/site';
import { features } from '../config/features';
import { isPending } from './format';

const clean = <T extends Record<string, unknown>>(o: T) =>
  Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '' && !isPending(v)),
  );

export function brewerySchema(siteUrl: URL) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Brewery',
    '@id': new URL('/#brewery', siteUrl).href,
    name: site.name,
    description: site.description,
    url: siteUrl.href,
    image: new URL('/og-default.png', siteUrl).href,
    servesCuisine: 'Cerveza artesanal',
    areaServed: ['Girardota', 'Copacabana', 'Barbosa', 'Bello', 'Medellín', 'Valle de Aburrá'],
    address: clean({
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      addressCountry: site.address.country,
    }),
    openingHours: site.openingHours,
    telephone: site.whatsappNumber ? `+${site.whatsappNumber}` : undefined,
    sameAs: [site.social.instagram, site.social.tiktok].filter(Boolean),
  });
}

export function productSchema(beer: CollectionEntry<'beers'>['data'], url: string, imageUrl?: string) {
  // Phase 1 publishes no prices or offers.
  const offers = beer.formats
    .filter((f) => features.shop && f.priceCOP !== null)
    .map((f) =>
      clean({
        '@type': 'Offer',
        sku: f.sku,
        price: f.priceCOP,
        priceCurrency: 'COP',
        availability: f.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        url,
      }),
    );
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: beer.name,
    description: beer.description,
    category: beer.style,
    brand: { '@type': 'Brand', name: site.name },
    image: imageUrl,
    url,
    additionalProperty:
      beer.abv !== null ? [{ '@type': 'PropertyValue', name: 'ABV', value: `${beer.abv}%` }] : undefined,
    offers: offers.length ? offers : undefined,
  });
}

export function eventSchema(ev: CollectionEntry<'events'>['data'], url: string, imageUrl?: string) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: ev.title,
    description: ev.description,
    startDate: ev.date.toISOString(),
    endDate: ev.endDate?.toISOString(),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: imageUrl,
    url,
    location: {
      '@type': 'Place',
      name: ev.venue,
      address: { '@type': 'PostalAddress', streetAddress: ev.address, addressLocality: ev.municipality, addressRegion: 'Antioquia', addressCountry: 'CO' },
    },
    organizer: { '@type': 'Organization', name: site.name },
  });
}
