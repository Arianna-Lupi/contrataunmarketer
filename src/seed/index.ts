/**
 * Script de seed standalone (no es un comando built-in de Payload).
 * Puebla el Global `nav-footer`, las Collections `especialidades`/`testimonios`
 * y la página `pages` (slug: 'home', layout de blocks) con el copy exacto
 * de `.planning/design-reference/direccion-A-cobalto.html`.
 *
 * Uso: `npm run seed` (requiere DATABASE_URI real apuntando a una base migrada).
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import type { Page } from '../payload-types'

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
        { label: 'Especialistas', href: '/especialistas' },
        { label: 'Para freelancers', href: '/aplica-como-experto' },
        { label: 'Blog', href: '#' },
      ],
      copyrightText: '© 2026 contrataunmarketer.com · Talento de LATAM para el mundo',
    },
  })
  console.log('✓ Sembrado global "nav-footer"')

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

  const { totalDocs: testimoniosCount } = await payload.count({ collection: 'testimonios' })
  if (testimoniosCount === 0) {
    const testimonios = [
      {
        order: 1,
        resultLabel: 'Resultados en 30 días',
        quote:
          'Encontramos un especialista SEO en 3 días. En 30 días ya teníamos resultados visibles en posicionamiento orgánico. El proceso de validación es serio.',
        authorInitials: 'MR',
        authorName: 'María Rodríguez',
        authorRole: 'CMO · Agencia digital, México',
      },
      {
        order: 2,
        resultLabel: '60% de ahorro',
        quote:
          'Ahorramos más del 60% comparado con contratar localmente, con la misma calidad o mejor. No volvemos al modelo tradicional de reclutamiento.',
        authorInitials: 'JL',
        authorName: 'Jorge Leal',
        authorRole: 'CEO · SaaS B2B, Miami',
      },
      {
        order: 3,
        resultLabel: 'Match perfecto',
        quote:
          'El primer candidato que nos presentaron era exactamente lo que buscábamos. Lo que normalmente nos tomaría 3 meses, tardó 4 días.',
        authorInitials: 'AP',
        authorName: 'Andrea Pérez',
        authorRole: 'Directora de Marketing · E-commerce',
      },
    ]
    for (const data of testimonios) {
      await payload.create({ collection: 'testimonios', data })
    }
    console.log('✓ Sembrados 3 docs de la Collection "testimonios"')
  } else {
    console.log('· Collection "testimonios" ya tiene documentos — se omite el seed (idempotente)')
  }

  const homeLayout: Page['layout'] = [
    {
      blockType: 'hero',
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
    {
      blockType: 'statsBand',
      stats: [
        { value: '500', suffix: '+', label: 'Especialistas validados' },
        { value: '48', suffix: 'h', label: 'Tiempo promedio de match' },
        { value: '95', suffix: '%', label: 'Tasa de contratación' },
        { value: '60', suffix: '%', label: 'Ahorro vs. contratar en EE.UU.' },
      ],
    },
    {
      blockType: 'especialidadesSection',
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
    {
      blockType: 'procesoSection',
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
    {
      blockType: 'testimoniosSection',
      sectionNumber: '03',
      sectionLabel: 'Resultados',
      title: 'Lo que dicen quienes ya contrataron.',
      subtitle: 'Empresas de toda LATAM y EE.UU. que dejaron de perder tiempo buscando talento.',
    },
    {
      blockType: 'comparacionSection',
      sectionNumber: '04',
      sectionLabel: 'Comparación',
      title: 'Por qué somos diferentes.',
      subtitle:
        'No somos una bolsa de trabajo ni una agencia tradicional. Somos un sistema de matching con una base de talento ya validada.',
      criterioColumnLabel: 'Criterio',
      columnHeaders: [
        { label: 'Contrataunmarketer' },
        { label: 'Freelancer sin filtro' },
        { label: 'Agencia tradicional' },
        { label: 'Contratación interna' },
      ],
      rows: [
        {
          criterio: 'Tiempo para arrancar',
          cells: [
            { text: '3–5 días', icon: 'check' },
            { text: '2–3 semanas', icon: 'none' },
            { text: '2–3 semanas', icon: 'none' },
            { text: '1–3 meses', icon: 'none' },
          ],
        },
        {
          criterio: 'Candidatos validados',
          cells: [
            { text: 'Sí, top 1%', icon: 'check' },
            { text: 'Sin validar', icon: 'cross' },
            { text: 'Parcialmente', icon: 'none' },
            { text: 'Tú validas', icon: 'cross' },
          ],
        },
        {
          criterio: 'Costo relativo',
          cells: [
            { text: '$$', icon: 'check' },
            { text: '$', icon: 'none' },
            { text: '$$$$', icon: 'none' },
            { text: '$$$$', icon: 'none' },
          ],
        },
        {
          criterio: 'Riesgo de mala contratación',
          cells: [
            { text: 'Mínimo', icon: 'check' },
            { text: 'Alto', icon: 'none' },
            { text: 'Medio', icon: 'none' },
            { text: 'Alto', icon: 'none' },
          ],
        },
        {
          criterio: 'Rematch gratuito',
          cells: [
            { text: 'Siempre', icon: 'check' },
            { text: 'No', icon: 'cross' },
            { text: 'No', icon: 'cross' },
            { text: 'No', icon: 'cross' },
          ],
        },
        {
          criterio: 'Solo pagas si contratas',
          cells: [
            { text: 'Sí', icon: 'check' },
            { text: 'No', icon: 'cross' },
            { text: 'No', icon: 'cross' },
            { text: 'No', icon: 'cross' },
          ],
        },
      ],
    },
    {
      blockType: 'ctaFinal',
      headline: '¿Listo para contratar',
      headlineAccent: 'sin riesgos?',
      subcopy:
        'Cuéntanos qué necesitas y te presentamos candidatos en 48 horas. Solo pagas si contratas.',
      ctaPrimaryLabel: 'Buscar mi especialista →',
      ctaPrimaryHref: '/contratar',
      ctaSecondaryLabel: 'Aplica como experto',
      ctaSecondaryHref: '/aplica-como-experto',
    },
  ]

  const { docs: existingHomePages } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
  })

  if (existingHomePages[0]) {
    await payload.update({
      collection: 'pages',
      id: existingHomePages[0].id,
      data: { title: 'Home', slug: 'home', layout: homeLayout },
    })
    console.log('✓ Actualizada página "home" (pages)')
  } else {
    await payload.create({
      collection: 'pages',
      data: { title: 'Home', slug: 'home', layout: homeLayout },
    })
    console.log('✓ Creada página "home" (pages)')
  }

  console.log('Seed completo.')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Error en el seed:', err)
  process.exit(1)
})
