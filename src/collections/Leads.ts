import type { CollectionConfig } from 'payload'

import { PRESUPUESTO_OPTIONS } from '@/lib/leadOptions'

// Collection del core value de la v1 (FORM-01 a FORM-04): guarda cada envío
// del formulario de prospección de /contratar. Esta Collection está pensada
// para crecer — cuando lleguen las preguntas reales de ClickUp, se agregan
// como entradas nuevas al array `fields`, sin cambiar el `slug` ni los fields
// existentes (FORM-04).
export const Leads: CollectionConfig = {
  slug: 'leads',
  // CR-01: el default real de Payload cuando una Collection no declara
  // `access` ya es `Boolean(req.user)` para create/read/update/delete (no
  // público — el comentario anterior de este bloque afirmaba lo contrario y
  // eso fue lo que llevó a abrir `create: () => true` por error). Por eso
  // `create` NO necesita forzarse a público: el Server Action
  // `submitLeadAction` (src/app/(frontend)/contratar/actions.ts) crea leads
  // para visitantes anónimos vía la Local API de Payload, y la Local API
  // bypassea `access` por defecto (`overrideAccess: true` salvo que se pase
  // `overrideAccess: false` explícitamente, cosa que `actions.ts` no hace).
  // Dejar `create` público solo abría un `POST /api/leads` anónimo que se
  // saltaba el honeypot, el guard de tiempo y el status hardcodeado — el
  // flujo de creación desde el formulario sigue funcionando exactamente
  // igual con `create: () => false`.
  access: {
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: 'companyName',
    defaultColumns: ['companyName', 'contactName', 'especialidad', 'status', 'createdAt'],
    group: 'Prospección',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'companyName',
      type: 'text',
      required: true,
      label: 'Nombre de empresa',
      maxLength: 200,
    },
    {
      name: 'contactName',
      type: 'text',
      required: true,
      label: 'Nombre de contacto',
      maxLength: 200,
    },
    {
      name: 'contactEmail',
      type: 'email',
      required: true,
      label: 'Email de contacto',
    },
    {
      name: 'contactPhone',
      type: 'text',
      label: 'Teléfono de contacto',
      maxLength: 30,
    },
    {
      name: 'especialidad',
      type: 'relationship',
      relationTo: 'especialidades',
      hasMany: false,
      required: true,
      label: 'Especialidad buscada',
    },
    {
      name: 'descripcionNecesidad',
      type: 'textarea',
      required: true,
      label: 'Descripción de la necesidad',
      maxLength: 2000,
    },
    {
      name: 'presupuestoEstimado',
      type: 'select',
      label: 'Presupuesto estimado',
      options: [...PRESUPUESTO_OPTIONS],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'nuevo',
      label: 'Estado',
      options: [
        { label: 'Nuevo', value: 'nuevo' },
        { label: 'Contactado', value: 'contactado' },
        { label: 'Descartado', value: 'descartado' },
      ],
    },
  ],
}
