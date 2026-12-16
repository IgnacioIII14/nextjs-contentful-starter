import { site } from '../config/site';

/** Prefilled WhatsApp messages by page. Edit copy here. */
export const waMessages = {
  default: 'Hola Quintanorte, quiero información sobre sus cervezas.',
  cervezas: 'Hola Quintanorte, quiero saber dónde encontrar sus cervezas.',
  domicilios: 'Hola Quintanorte, quiero hacer un pedido a domicilio.',
  eventos: 'Hola Quintanorte, quiero información sobre sus eventos.',
  negocios: 'Hola, tengo un negocio y quiero vender Quintanorte.',
  maquila: 'Hola, quiero cotizar una cerveza de la casa (maquila).',
  club: 'Hola, quiero unirme al Club Quintanorte.',
  puntos: 'Hola, ¿dónde puedo comprar Quintanorte cerca de mí?',
} as const;

export type WaKey = keyof typeof waMessages;

/**
 * Builds a wa.me link. If the business number is not configured yet,
 * falls back to wa.me without number (the user picks the contact).
 */
export function whatsappUrl(message: string, number: string = site.whatsappNumber): string {
  const clean = number.replace(/\D/g, '');
  const base = clean ? `https://wa.me/${clean}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(message)}`;
}
