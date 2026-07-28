/**
 * Script de seed standalone (no es un comando built-in de Payload).
 * Puebla los Globals/Collections de la landing A · Cobalto con el copy exacto
 * de `.planning/design-reference/direccion-A-cobalto.html`.
 *
 * Uso: `npm run seed` (requiere DATABASE_URI real apuntando a una base migrada).
 */
import config from '@payload-config'
import { getPayload } from 'payload'

async function seed() {
  const payload = await getPayload({ config })

  await payload.updateGlobal({
    slug: 'nav-footer',
    data: {
      logoPrefix: 'contrata',
      logoAccent: 'unmarketer',
      navLinks: [
        { label: 'Cómo funciona', href: '#como-funciona' },
        { label: 'Especialidades', href: '#especialidades' },
        { label: 'Resultados', href: '#resultados' },
      ],
      ctaSecondaryLabel: 'Aplica como experto',
      ctaSecondaryHref: '/aplica-como-experto',
      ctaPrimaryLabel: 'Contratar ahora',
      ctaPrimaryHref: '/contratar',
      footerNavLinks: [
        { label: 'Cómo funciona', href: '#como-funciona' },
        { label: 'Especialidades', href: '#especialidades' },
        { label: 'Para freelancers', href: '/aplica-como-experto' },
        { label: 'Blog', href: '#' },
      ],
      copyrightText: '© 2026 contrataunmarketer.com · Talento de LATAM para el mundo',
    },
  })
  console.log('✓ Sembrado global "nav-footer"')

  await payload.updateGlobal({
    slug: 'hero',
    data: {
      kicker: 'Top 1% del talento de LATAM',
      headline: 'Talento validado en marketing, código',
      headlineAccent: 'e IA.',
      subcopy:
        'Especialistas en SEO, paid media, desarrollo y automatización con IA. Sin meses de búsqueda, sin malas contrataciones. Listos en 48 horas.',
      ctaPrimaryLabel: 'Buscar mi especialista →',
      ctaPrimaryHref: '/contratar',
      ctaSecondaryLabel: 'Ver cómo funciona',
      ctaSecondaryHref: '#como-funciona',
      guarantees: [
        {
          number: '01',
          title: 'Solo pagas si contratas',
          description: 'Conocer candidatos no cuesta nada.',
        },
        {
          number: '02',
          title: 'Prueba de 2 semanas',
          description: 'Trabaja con tu especialista sin riesgo.',
        },
        {
          number: '03',
          title: 'Rematch sin costo',
          description: 'Si no es la persona, buscamos otra.',
        },
      ],
    },
  })
  console.log('✓ Sembrado global "hero"')

  await payload.updateGlobal({
    slug: 'stats-band',
    data: {
      stats: [
        { value: '500', suffix: '+', label: 'Especialistas validados' },
        { value: '48', suffix: 'h', label: 'Tiempo promedio de match' },
        { value: '95', suffix: '%', label: 'Tasa de contratación' },
        { value: '60', suffix: '%', label: 'Ahorro vs. contratar en EE.UU.' },
      ],
    },
  })
  console.log('✓ Sembrado global "stats-band"')

  const { totalDocs: especialidadesCount } = await payload.count({ collection: 'especialidades' })
  if (especialidadesCount === 0) {
    const especialidades = [
      { order: 1, name: 'SEO', description: 'Posicionamiento orgánico, técnico y de contenido' },
      {
        order: 2,
        name: 'Paid Media',
        description: 'Google Ads, Meta Ads y LinkedIn orientados a ROI real',
      },
      {
        order: 3,
        name: 'Desarrollo Web',
        description: 'Frontend, backend y full-stack con foco en performance',
      },
      {
        order: 4,
        name: 'Automatización e IA',
        description: 'Agentes, workflows y sistemas con inteligencia artificial',
      },
      {
        order: 5,
        name: 'Contenido',
        description: 'Redactores, estrategas y creadores de contenido SEO',
      },
      {
        order: 6,
        name: 'Analytics',
        description: 'Especialistas en GA4, Looker Studio y Power BI',
      },
      {
        order: 7,
        name: 'Growth Marketing',
        description: 'Experimentación, adquisición y optimización de funnels',
      },
      {
        order: 8,
        name: 'E-commerce',
        description: 'Shopify, WooCommerce y marketplaces como Amazon',
      },
    ]
    for (const data of especialidades) {
      await payload.create({ collection: 'especialidades', data })
    }
    console.log('✓ Sembrados 8 docs de la Collection "especialidades"')
  } else {
    console.log('· Collection "especialidades" ya tiene documentos — se omite el seed (idempotente)')
  }

  await payload.updateGlobal({
    slug: 'especialidades-section',
    data: {
      sectionNumber: '01',
      sectionLabel: 'Especialidades',
      title: 'El experto que necesitas, cuando lo necesitas.',
      subtitle:
        'Desde SEO y pauta pagada hasta desarrollo e inteligencia artificial. Cada especialista pasa por una validación rigurosa antes de entrar a la base.',
      tags: [
        { label: 'Email marketing' },
        { label: 'CRO' },
        { label: 'Programmatic SEO' },
        { label: 'Social media' },
        { label: 'Product marketing' },
        { label: 'UX writing' },
        { label: 'WordPress' },
        { label: 'Webflow' },
        { label: 'Shopify SEO' },
        { label: 'Marketing automation' },
      ],
    },
  })
  console.log('✓ Sembrado global "especialidades-section"')

  await payload.updateGlobal({
    slug: 'proceso-section',
    data: {
      sectionNumber: '02',
      sectionLabel: 'Proceso',
      title: 'De la búsqueda al resultado, en menos de una semana.',
      subtitle: 'Sin filtrar 200 CVs. Sin entrevistas interminables. Sin riesgo.',
      steps: [
        {
          time: 'Hoy',
          title: 'Cuéntanos qué necesitas',
          description:
            'Llenas un formulario de 5 minutos. Un especialista te contacta en menos de 24 horas para afinar el perfil.',
        },
        {
          time: 'En 48 horas',
          title: 'Conoces a tu especialista',
          description:
            'Te presentamos hasta 3 candidatos validados que hacen match exacto. Sin candidatos aleatorios.',
        },
        {
          time: 'Esta semana',
          title: 'Arrancan los resultados',
          description:
            'Prueba de 2 semanas sin riesgo. Si no estás satisfecho, hacemos un rematch sin costo.',
        },
        {
          time: 'Este mes',
          title: 'Escala cuando quieras',
          description: 'Agrega más especialistas, cambia de perfil o pausa. Tú controlas el equipo.',
        },
      ],
    },
  })
  console.log('✓ Sembrado global "proceso-section"')

  console.log('Seed completo.')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Error en el seed:', err)
  process.exit(1)
})
