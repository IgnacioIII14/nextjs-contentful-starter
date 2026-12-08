/**
 * Global business configuration. Values marked PENDIENTE must be confirmed
 * by Quintanorte (see PENDIENTES.md). Never invent business data here.
 */
export const PENDING = (label: string) => `[[PENDIENTE: ${label}]]`;

export const site = {
  name: 'Quintanorte Cervecería',
  shortName: 'Quintanorte',
  tagline: 'La cerveza del norte, hecha en Girardota',
  description:
    'Cerveza artesanal de Girardota, Antioquia. Encuéntranos en eventos y puntos de venta del norte del Valle de Aburrá, pide a domicilio o lleva Quintanorte a tu negocio.',
  locale: 'es_CO',
  /** Public URL, from SITE_URL (astro.config.mjs). Use Astro.site in components. */
  whatsappNumber: import.meta.env.PUBLIC_WHATSAPP_NUMBER ?? '',
  email: PENDING('correo de contacto'),
  address: {
    street: PENDING('dirección de la cervecería'),
    locality: 'Girardota',
    region: 'Antioquia',
    country: 'CO',
  },
  openingHours: PENDING('horarios de atención'),
  social: {
    instagram: 'https://www.instagram.com/quintanorte_cerveceria',
    tiktok: '', // PENDIENTE: usuario de TikTok
  },
  hashtag: PENDING('hashtag de marca'),
  foundedYear: PENDING('año de fundación'),
  /** Editable announcement bar shown on every page. Empty string hides it. */
  announcement: 'Domicilios en Girardota de jueves a sábado · Pide por WhatsApp',
} as const;

export const nav = [
  { label: 'Cervezas', href: '/cervezas' },
  { label: 'Eventos', href: '/eventos' },
  { label: 'Dónde encontrarnos', href: '/donde-encontrarnos' },
  { label: 'Domicilios', href: '/domicilios' },
  { label: 'Club', href: '/club' },
  {
    label: 'Para negocios',
    href: '/negocios',
    children: [
      { label: 'Bares, restaurantes y eventos', href: '/negocios' },
      { label: 'Tu cerveza de la casa (maquila)', href: '/maquila' },
    ],
  },
  { label: 'Nosotros', href: '/nosotros' },
] as const;

export const municipalities = [
  'Girardota',
  'Copacabana',
  'Barbosa',
  'Bello',
  'Medellín',
  'Otro',
] as const;
