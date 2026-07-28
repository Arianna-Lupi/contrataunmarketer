import type { CollectionConfig } from 'payload'

// Collection del core value de la v1 (FORM-01 a FORM-04): guarda cada envío
// del formulario de prospección de /contratar. Esta Collection está pensada
// para crecer — cuando lleguen las preguntas reales de ClickUp, se agregan
// como entradas nuevas al array `fields`, sin cambiar el `slug` ni los fields
// existentes (FORM-04).
export const Leads: CollectionConfig = {
  slug: 'leads',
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
