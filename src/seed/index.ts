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

  console.log('Seed completo.')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Error en el seed:', err)
  process.exit(1)
})
