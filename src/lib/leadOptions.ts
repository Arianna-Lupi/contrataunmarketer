/**
 * Fuente de verdad única para las opciones de "presupuesto estimado" del
 * formulario de prospección (/contratar). Ver REVIEW.md WR-04: antes estaban
 * duplicadas entre `src/collections/Leads.ts` (options del select en
 * Payload) y `src/app/(frontend)/contratar/LeadForm.tsx` (render client-side),
 * lo que permitía que ambas listas divergieran silenciosamente.
 *
 * Se importa tanto en `Leads.ts` (usa `label`/`value`, formato nativo de
 * Payload) como en `LeadForm.tsx` y `actions.ts` (validación runtime del
 * valor recibido en el Server Action, ver WR-03).
 */
export const PRESUPUESTO_OPTIONS = [
  { label: 'Menos de $500 USD/mes', value: 'menos-500' },
  { label: '$500 - $1,500 USD/mes', value: '500-1500' },
  { label: '$1,500 - $3,000 USD/mes', value: '1500-3000' },
  { label: '$3,000 - $6,000 USD/mes', value: '3000-6000' },
  { label: 'Más de $6,000 USD/mes', value: 'mas-6000' },
  { label: 'Prefiero conversarlo con un especialista', value: 'prefiero-conversarlo' },
] as const

export const PRESUPUESTO_VALUES = PRESUPUESTO_OPTIONS.map((option) => option.value)

export type PresupuestoEstimadoValue = (typeof PRESUPUESTO_OPTIONS)[number]['value']
