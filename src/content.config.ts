/**
 * Content collections. The team edits files in src/content/* (see README.md).
 * `null` in a price/number field means the data is still pending: the site
 * shows a visible [[PENDIENTE]] marker instead of inventing a value.
 * Files starting with "_" are templates and are not published.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pendingNumber = z.number().nonnegative().nullable();
const text = z.string().min(1);

const beers = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/beers' }),
  schema: ({ image }) =>
    z.object({
      name: text,
      slug: z.string().regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones, sin acentos'),
      style: text,
      family: z.enum(['lager', 'ale', 'oscura', 'especial']),
      abv: pendingNumber, // % alcohol — REQUIRED by law before publishing real data
      ibu: pendingNumber,
      description: text,
      tastingNotes: z.array(z.string()).default([]),
      pairing: z.array(z.string()).default([]),
      formats: z
        .array(
          z.object({
            type: z.enum(['botella', 'lata', 'barril', 'pack']),
            ml: z.number().positive(),
            label: z.string().optional(),
            priceCOP: pendingNumber, // taxes included
            sku: text,
            available: z.boolean().default(true),
          }),
        )
        .min(1),
      limitedEdition: z.boolean().default(false),
      featured: z.boolean().default(false),
      order: z.number().default(100),
      medals: z
        .array(z.object({ competition: text, award: text, year: z.number().int().optional() }))
        .default([]),
      image: image().optional(),
      imageAlt: z.string().optional(),
    }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/events' }),
  schema: ({ image }) =>
    z.object({
      /** Drafts (e.g. the template file) are never published. */
      draft: z.boolean().default(false),
      title: text,
      date: z.coerce.date(),
      endDate: z.coerce.date().optional(),
      venue: text,
      municipality: text,
      address: text,
      mapUrl: z.url().optional(),
      description: text,
      type: z.enum(['municipal', 'festival', 'masivo', 'propio']),
      image: image().optional(),
      imageAlt: z.string().optional(),
      gallery: z.array(image()).default([]),
    }),
});

const points = defineCollection({
  loader: glob({ pattern: '**/[^_]*.json', base: './src/content/points' }),
  schema: z.object({
    name: text,
    type: z.enum(['bar', 'restaurante', 'tienda']),
    municipality: text,
    address: text,
    mapUrl: z.url().optional(),
    instagram: z.url().optional(),
    hasTap: z.boolean().default(false),
    lat: z.number().optional(),
    lng: z.number().optional(),
  }),
});

const zones = defineCollection({
  loader: glob({ pattern: '**/[^_]*.json', base: './src/content/zones' }),
  schema: z.object({
    name: text,
    order: z.number().default(100),
    municipalities: z.array(text).min(1),
    deliveryDays: z.array(text).min(1),
    feeCOP: pendingNumber,
    minOrderCOP: pendingNumber,
    notes: z.string().optional(),
  }),
});

const products = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      name: text,
      slug: z.string().regex(/^[a-z0-9-]+$/),
      type: z.enum(['pack', 'barril', 'regalo', 'club']),
      contents: text,
      priceCOP: pendingNumber,
      sku: text,
      image: image().optional(),
      imageAlt: z.string().optional(),
      available: z.boolean().default(true),
    }),
});

export const collections = { beers, events, points, zones, products };
