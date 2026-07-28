import type { CollectionConfig } from 'payload'

export const Testimonios: CollectionConfig = {
  slug: 'testimonios',
  admin: {
    useAsTitle: 'authorName',
    defaultColumns: ['order', 'authorName'],
    group: 'Landing',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'order',
      type: 'number',
      required: true,
    },
    {
      name: 'resultLabel',
      type: 'text',
      required: true,
    },
    {
      name: 'quote',
      type: 'textarea',
      required: true,
    },
    {
      name: 'authorInitials',
      type: 'text',
      required: true,
    },
    {
      name: 'authorName',
      type: 'text',
      required: true,
    },
    {
      name: 'authorRole',
      type: 'text',
      required: true,
    },
  ],
}
