import type { Block, CollectionConfig } from 'payload'
import { validateHref } from '../lib/fieldValidators'

/**
 * Blocks-based page builder: una collection genérica `pages` en vez de un
 * Global fijo por sección. Cada bloque reutiliza exactamente los campos que
 * antes vivían en su propio Global (`Hero`, `StatsBand`, etc.) — solo cambia
 * dónde vive el schema, no su forma. Permite agregar/quitar/reordenar
 * secciones desde un único editor de página, y soporta futuras páginas
 * además de Home. Patrón estándar de Payload, mismo enfoque que
 * apturio/website/src/blocks (un folder/config por bloque).
 */

const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Hero' },
  fields: [
    { name: 'kicker', type: 'text' },
    { name: 'headline', type: 'text' },
    { name: 'headlineAccent', type: 'text' },
    { name: 'subcopy', type: 'textarea' },
    { name: 'ctaPrimaryLabel', type: 'text' },
    {
      name: 'ctaPrimaryHref',
      type: 'text',
      defaultValue: '/contratar',
      validate: validateHref,
    },
    { name: 'ctaSecondaryLabel', type: 'text' },
    {
      name: 'ctaSecondaryHref',
      type: 'text',
      defaultValue: '#como-funciona',
      validate: validateHref,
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

const StatsBandBlock: Block = {
  slug: 'statsBand',
  labels: { singular: 'Banda de Stats', plural: 'Banda de Stats' },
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

const EspecialidadesSectionBlock: Block = {
  slug: 'especialidadesSection',
  labels: { singular: 'Especialidades', plural: 'Especialidades' },
  fields: [
    { name: 'sectionNumber', type: 'text', defaultValue: '01' },
    { name: 'sectionLabel', type: 'text', defaultValue: 'Especialidades' },
    { name: 'title', type: 'text' },
    { name: 'subtitle', type: 'textarea' },
    {
      name: 'tags',
      type: 'array',
      minRows: 10,
      maxRows: 10,
      fields: [{ name: 'label', type: 'text' }],
    },
  ],
}

const ProcesoSectionBlock: Block = {
  slug: 'procesoSection',
  labels: { singular: 'Proceso', plural: 'Proceso' },
  fields: [
    { name: 'sectionNumber', type: 'text', defaultValue: '02' },
    { name: 'sectionLabel', type: 'text', defaultValue: 'Proceso' },
    { name: 'title', type: 'text' },
    { name: 'subtitle', type: 'textarea' },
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

const TestimoniosSectionBlock: Block = {
  slug: 'testimoniosSection',
  labels: { singular: 'Testimonios', plural: 'Testimonios' },
  fields: [
    { name: 'sectionNumber', type: 'text', defaultValue: '03' },
    { name: 'sectionLabel', type: 'text', defaultValue: 'Resultados' },
    { name: 'title', type: 'text' },
    { name: 'subtitle', type: 'textarea' },
  ],
}

const ComparacionSectionBlock: Block = {
  slug: 'comparacionSection',
  labels: { singular: 'Comparación', plural: 'Comparación' },
  fields: [
    { name: 'sectionNumber', type: 'text', defaultValue: '04' },
    { name: 'sectionLabel', type: 'text', defaultValue: 'Comparación' },
    { name: 'title', type: 'text' },
    { name: 'subtitle', type: 'textarea' },
    { name: 'criterioColumnLabel', type: 'text', defaultValue: 'Criterio' },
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

const CtaFinalBlock: Block = {
  slug: 'ctaFinal',
  labels: { singular: 'CTA Final', plural: 'CTA Final' },
  fields: [
    { name: 'headline', type: 'text' },
    { name: 'headlineAccent', type: 'text' },
    { name: 'subcopy', type: 'textarea' },
    { name: 'ctaPrimaryLabel', type: 'text' },
    {
      name: 'ctaPrimaryHref',
      type: 'text',
      defaultValue: '/contratar',
      validate: validateHref,
    },
    { name: 'ctaSecondaryLabel', type: 'text' },
    {
      name: 'ctaSecondaryHref',
      type: 'text',
      defaultValue: '/aplica-como-experto',
      validate: validateHref,
    },
  ],
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug'],
    group: 'Landing',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: "Usar 'home' para la página de inicio.",
      },
    },
    {
      name: 'layout',
      type: 'blocks',
      required: true,
      blocks: [
        HeroBlock,
        StatsBandBlock,
        EspecialidadesSectionBlock,
        ProcesoSectionBlock,
        TestimoniosSectionBlock,
        ComparacionSectionBlock,
        CtaFinalBlock,
      ],
    },
  ],
}
