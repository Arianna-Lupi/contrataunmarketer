import type { GlobalConfig } from 'payload'
import { validateHref } from '../lib/fieldValidators'

export const NavFooter: GlobalConfig = {
  slug: 'nav-footer',
  label: 'Navbar y Footer',
  admin: {
    group: 'Landing',
    description: 'Logo, links de navegación, botones (CTAs) y footer — se muestran en todas las páginas.',
  },
  fields: [
    {
      name: 'logoPrefix',
      type: 'text',
      defaultValue: 'contrata',
    },
    {
      name: 'logoAccent',
      type: 'text',
      defaultValue: 'unmarketer',
    },
    {
      name: 'navLinks',
      type: 'array',
      fields: [
        { name: 'label', type: 'text' },
        { name: 'href', type: 'text', validate: validateHref },
      ],
    },
    {
      name: 'ctaSecondaryLabel',
      type: 'text',
      defaultValue: 'Aplica como experto',
    },
    {
      name: 'ctaSecondaryHref',
      type: 'text',
      // Ruta placeholder de Fase 4 (aplicación de especialistas) — per CONTEXT.md Deferred.
      defaultValue: '/aplica-como-experto',
      validate: validateHref,
    },
    {
      name: 'ctaPrimaryLabel',
      type: 'text',
      defaultValue: 'Contratar ahora',
    },
    {
      name: 'ctaPrimaryHref',
      type: 'text',
      // Ruta placeholder de Fase 3 (formulario de prospección) — per CONTEXT.md Deferred.
      defaultValue: '/contratar',
      validate: validateHref,
    },
    {
      name: 'footerNavLinks',
      type: 'array',
      fields: [
        { name: 'label', type: 'text' },
        { name: 'href', type: 'text', validate: validateHref },
      ],
    },
    {
      name: 'copyrightText',
      type: 'text',
    },
  ],
}
