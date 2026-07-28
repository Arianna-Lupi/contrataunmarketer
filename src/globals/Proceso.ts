import type { GlobalConfig } from 'payload'

export const Proceso: GlobalConfig = {
  slug: 'proceso-section',
  admin: {
    group: 'Landing',
  },
  fields: [
    {
      name: 'sectionNumber',
      type: 'text',
      defaultValue: '02',
    },
    {
      name: 'sectionLabel',
      type: 'text',
      defaultValue: 'Proceso',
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
      name: 'steps',
      type: 'array',
      minRows: 4,
      maxRows: 4,
      fields: [
        { name: 'time', type: 'text' },
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
}
