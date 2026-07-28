import type { CollectionConfig } from 'payload'

import { validateUrlFormatField } from '@/lib/fieldValidators'

// Collection EXPT-01: aplicaciones de nuevos especialistas a la base de
// talento, enviadas desde /aplica-como-experto. NO da de alta automática en
// `especialistas` — Ari revisa cada aplicación manualmente desde /admin y
// decide si promueve al aplicante (proceso manual, per 04-CONTEXT.md).
//
// CR-01: el default real de Payload cuando una Collection no declara `access`
// ya es `Boolean(req.user)` para create/read/update/delete (no público, al
// revés de lo que decía este comentario antes). Por eso `create` NO necesita
// (ni debe) forzarse a `() => true`: el Server Action `submitAplicacionAction`
// (src/app/(frontend)/aplica-como-experto/actions.ts) crea la aplicación vía
// la Local API de Payload, que bypassea `access` por defecto
// (`overrideAccess: true` salvo que se pase `overrideAccess: false`
// explícitamente, cosa que `actions.ts` no hace). Dejar `create` público solo
// abría un `POST /api/aplicaciones-especialista` anónimo que se saltaba el
// honeypot, el guard de tiempo y las validaciones de formato (que solo viven
// en `actions.ts`), y permitía inyectar `status` arbitrario. `read`/`update`/
// `delete` quedan restringidos a Ari autenticada porque esta Collection
// guarda el email/portfolio de terceros.
export const AplicacionesEspecialista: CollectionConfig = {
  slug: 'aplicaciones-especialista',
  access: {
    create: () => false,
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
      // WR-02: defensa en profundidad — sin esto, el formato de la URL solo
      // se validaba en `submitAplicacionAction` (Server Action), que un
      // futuro uso directo de la API o una edición desde /admin se saltaría.
      validate: validateUrlFormatField,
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
