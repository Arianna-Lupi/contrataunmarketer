import type { CollectionConfig } from 'payload'

// Taxonomía reutilizable de ESPC-02 (los 8 roles de especialidad).
// No incluye campos de Especialista real (foto, skills, disponibilidad) —
// eso es ESPC-01, Fase 4, que agregará una relación hacia esta collection.
export const Especialidades: CollectionConfig = {
  slug: 'especialidades',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['order', 'name'],
    group: 'Landing',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'order',
      type: 'number',
      required: true,
      unique: true,
    },
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'text',
      required: true,
    },
  ],
}
