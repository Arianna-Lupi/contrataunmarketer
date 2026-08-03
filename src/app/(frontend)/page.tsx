import config from '@payload-config'
import { getPayload } from 'payload'
import { notFound } from 'next/navigation'

import { ScrollReveal } from '@/components/landing/ScrollReveal'
import { Nav } from '@/components/landing/Nav'
import { Hero } from '@/components/landing/Hero'
import { StatsBand } from '@/components/landing/StatsBand'
import { Especialidades } from '@/components/landing/Especialidades'
import { Proceso } from '@/components/landing/Proceso'
import { Testimonios } from '@/components/landing/Testimonios'
import { Comparacion } from '@/components/landing/Comparacion'
import { CtaFinal } from '@/components/landing/CtaFinal'
import { Footer } from '@/components/landing/Footer'

// Evita que `next build` intente ejecutar los fetches de Payload en build-time
// (mismo motivo por el que /admin y /api ya son dinámicas desde la Fase 1).
export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
  })

  const home = docs[0]
  if (!home) notFound()

  return (
    <main>
      <Nav />
      {home.layout.map((block, i) => {
        const key = block.id ?? `${block.blockType}-${i}`
        switch (block.blockType) {
          case 'hero':
            return <Hero key={key} block={block} />
          case 'statsBand':
            return (
              <ScrollReveal key={key}>
                <StatsBand block={block} />
              </ScrollReveal>
            )
          case 'especialidadesSection':
            return (
              <ScrollReveal key={key}>
                <Especialidades block={block} />
              </ScrollReveal>
            )
          case 'procesoSection':
            return (
              <ScrollReveal key={key}>
                <Proceso block={block} />
              </ScrollReveal>
            )
          case 'testimoniosSection':
            return (
              <ScrollReveal key={key}>
                <Testimonios block={block} />
              </ScrollReveal>
            )
          case 'comparacionSection':
            return (
              <ScrollReveal key={key}>
                <Comparacion block={block} />
              </ScrollReveal>
            )
          case 'ctaFinal':
            return (
              <ScrollReveal key={key}>
                <CtaFinal block={block} />
              </ScrollReveal>
            )
          default:
            return null
        }
      })}
      <ScrollReveal>
        <Footer />
      </ScrollReveal>
    </main>
  )
}
