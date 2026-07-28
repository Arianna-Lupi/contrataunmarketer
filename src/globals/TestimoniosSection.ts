import type { GlobalConfig } from 'payload'

export const TestimoniosSection: GlobalConfig = {
  slug: 'testimonios-section',
  admin: {
    group: 'Landing',
  },
  fields: [
    {
      name: 'sectionNumber',
      type: 'text',
      defaultValue: '03',
    },
    {
      name: 'sectionLabel',
      type: 'text',
      defaultValue: 'Resultados',
    },
    {
      name: 'title',
      type: 'text',
    },
    {
      name: 'subtitle',
      type: 'textarea',
    },
  ],
}
