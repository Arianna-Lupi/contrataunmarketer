import type { CollectionConfig } from 'payload'

// Collection EXPT-01: aplicaciones de nuevos especialistas a la base de
// talento, enviadas desde /aplica-como-experto. NO da de alta automática en
// `especialistas` — Ari revisa cada aplicación manualmente desde /admin y
// decide si promueve al aplicante (proceso manual, per 04-CONTEXT.md).
//
// Mismo patrón exacto de `Leads.ts`: `create` público a propósito porque el
// Server Action `submitAplicacionAction` (src/app/(frontend)/aplica-como-experto/actions.ts)
// crea la aplicación vía la Local API de Payload (que bypassea `access`);
// `read`/`update`/`delete` quedan restringidos a Ari autenticada porque esta
// Collection guarda el email/portfolio de terceros.
export const AplicacionesEspecialista: CollectionConfig = {
  slug: 'aplicaciones-especialista',
  access: {
    create: () => true,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'especialidad', 'status', 'createdAt'],
    group: 'Talento',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'nombre',
      type: 'text',
      required: true,
      label: 'Nombre',
      maxLength: 200,
    },
    {
      name: 'especialidad',
      type: 'relationship',
      relationTo: 'especialidades',
      hasMany: false,
      required: true,
      label: 'Especialidad de interés',
    },
    {
      name: 'email',
      type: 'email',
      required: true,
      label: 'Email',
    },
    {
      name: 'portfolioUrl',
      type: 'text',
      required: true,
      label: 'Portfolio o LinkedIn',
      maxLength: 500,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'nueva',
      label: 'Estado',
      options: [
        { label: 'Nueva', value: 'nueva' },
        { label: 'Revisada', value: 'revisada' },
        { label: 'Aceptada', value: 'aceptada' },
        { label: 'Rechazada', value: 'rechazada' },
      ],
    },
  ],
}
