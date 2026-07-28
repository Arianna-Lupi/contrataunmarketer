import type { CollectionConfig } from 'payload'

// Collection del core value de la v1 (FORM-01 a FORM-04): guarda cada envío
// del formulario de prospección de /contratar. Esta Collection está pensada
// para crecer — cuando lleguen las preguntas reales de ClickUp, se agregan
// como entradas nuevas al array `fields`, sin cambiar el `slug` ni los fields
// existentes (FORM-04).
export const Leads: CollectionConfig = {
  slug: 'leads',
  // CR-01: sin este bloque, Payload defaultea a acceso público (`() => true`)
  // para create/read/update/delete vía el API REST/GraphQL, filtrando el PII
  // de todos los leads y permitiendo escritura/borrado arbitrarios saltándose
  // por completo las protecciones de `actions.ts` (honeypot, guard de tiempo,
  // status hardcodeado).
  //
  // `create` permanece público a propósito: el Server Action
  // `submitLeadAction` (src/app/(frontend)/contratar/actions.ts) crea leads
  // para visitantes anónimos vía la Local API de Payload, y la Local API
  // bypassea `access` por defecto (`overrideAccess: true` salvo que se pase
  // `overrideAccess: false` explícitamente, cosa que `actions.ts` no hace).
  // Por lo tanto este `create: () => true` solo cierra el `POST /api/leads`
  // público del REST/GraphQL; el flujo de creación desde el formulario sigue
  // funcionando sin cambios.
  access: {
    create: () => true,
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
    },
    {
      name: 'contactName',
      type: 'text',
      required: true,
      label: 'Nombre de contacto',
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
    },
    {
      name: 'presupuestoEstimado',
      type: 'select',
      label: 'Presupuesto estimado',
      options: [
        { label: 'Menos de $500 USD/mes', value: 'menos-500' },
        { label: '$500 - $1,500 USD/mes', value: '500-1500' },
        { label: '$1,500 - $3,000 USD/mes', value: '1500-3000' },
        { label: '$3,000 - $6,000 USD/mes', value: '3000-6000' },
        { label: 'Más de $6,000 USD/mes', value: 'mas-6000' },
        { label: 'Prefiero conversarlo con un especialista', value: 'prefiero-conversarlo' },
      ],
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
