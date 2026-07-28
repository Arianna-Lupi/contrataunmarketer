import type { GlobalConfig } from 'payload'
import { validateHref } from '../lib/fieldValidators'

export const CtaFinal: GlobalConfig = {
  slug: 'cta-final',
  admin: {
    group: 'Landing',
  },
  fields: [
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
      validate: validateHref,
    },
    {
      name: 'ctaSecondaryLabel',
      type: 'text',
    },
    {
      name: 'ctaSecondaryHref',
      type: 'text',
      defaultValue: '/aplica-como-experto',
      validate: validateHref,
    },
  ],
}
