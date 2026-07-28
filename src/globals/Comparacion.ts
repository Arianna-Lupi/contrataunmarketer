import type { GlobalConfig } from 'payload'

export const Comparacion: GlobalConfig = {
  slug: 'comparacion-section',
  admin: {
    group: 'Landing',
  },
  fields: [
    {
      name: 'sectionNumber',
      type: 'text',
      defaultValue: '04',
    },
    {
      name: 'sectionLabel',
      type: 'text',
      defaultValue: 'Comparación',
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
      name: 'criterioColumnLabel',
      type: 'text',
      defaultValue: 'Criterio',
    },
    {
      name: 'columnHeaders',
      type: 'array',
      minRows: 4,
      maxRows: 4,
      fields: [{ name: 'label', type: 'text' }],
    },
    {
      name: 'rows',
      type: 'array',
      minRows: 6,
      maxRows: 6,
      fields: [
        { name: 'criterio', type: 'text' },
        {
          name: 'cells',
          type: 'array',
          minRows: 4,
          maxRows: 4,
          fields: [
            { name: 'text', type: 'text' },
            {
              name: 'icon',
              type: 'select',
              options: ['check', 'cross', 'none'],
              defaultValue: 'none',
            },
          ],
        },
      ],
    },
  ],
}
