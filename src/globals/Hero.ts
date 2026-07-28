import type { GlobalConfig } from 'payload'

export const Hero: GlobalConfig = {
  slug: 'hero',
  admin: {
    group: 'Landing',
  },
  fields: [
    {
      name: 'kicker',
      type: 'text',
    },
    {
      name: 'headline',
      type: 'text',
    },
    {
      name: 'headlineAccent',
      type: 'text',
    },
    {
      name: 'subcopy',
      type: 'textarea',
    },
    {
      name: 'ctaPrimaryLabel',
      type: 'text',
    },
    {
      name: 'ctaPrimaryHref',
      type: 'text',
      defaultValue: '/contratar',
    },
    {
      name: 'ctaSecondaryLabel',
      type: 'text',
    },
    {
      name: 'ctaSecondaryHref',
      type: 'text',
      defaultValue: '#como-funciona',
    },
    {
      name: 'guarantees',
      type: 'array',
      minRows: 3,
      maxRows: 3,
      fields: [
        { name: 'number', type: 'text' },
        { name: 'title', type: 'text' },
        { name: 'description', type: 'text' },
      ],
    },
  ],
}
