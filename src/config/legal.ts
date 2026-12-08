/**
 * Legal texts shown in the footer, age gate and checkout.
 * ⚠️ The client must validate these texts with their legal advisor.
 * Edit here only; every page reads from this file.
 */
export const legal = {
  minorsNotice:
    'Prohíbese el expendio de bebidas embriagantes a menores de edad. Ley 124 de 1994.',
  healthNotice: 'El exceso de alcohol es perjudicial para la salud.',
  /** Optional extra notice; set to '' to hide. Pending legal validation. */
  drivingNotice: '',
  idOnDelivery: 'Al recibir se solicitará documento de identidad.',
  ageGateDays: 30,
  legalAge: 18,
} as const;
