import type { GlobalConfig } from 'payload'

export const EspecialidadesSection: GlobalConfig = {
  slug: 'especialidades-section',
  admin: {
    group: 'Landing',
  },
  fields: [
    {
      name: 'sectionNumber',
      type: 'text',
      defaultValue: '01',
    },
    {
      name: 'sectionLabel',
      type: 'text',
      defaultValue: 'Especialidades',
    },
    {
      name: 'title',
      type: 'text',
    },
    {
      name: 'subtitle',
      type: 'textarea',
    },
    {
      name: 'tags',
      type: 'array',
      minRows: 10,
      maxRows: 10,
      fields: [{ name: 'label', type: 'text' }],
    },
  ],
}
