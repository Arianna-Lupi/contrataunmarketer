import type { GlobalConfig } from 'payload'

export const StatsBand: GlobalConfig = {
  slug: 'stats-band',
  admin: {
    group: 'Landing',
  },
  fields: [
    {
      name: 'stats',
      type: 'array',
      minRows: 4,
      maxRows: 4,
      fields: [
        { name: 'value', type: 'text' },
        { name: 'suffix', type: 'text' },
        { name: 'label', type: 'text' },
      ],
    },
  ],
}
