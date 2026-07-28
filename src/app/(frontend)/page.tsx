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

export default function HomePage() {
  return (
    <main>
      <Nav />
      <Hero />
      <StatsBand />
      <Especialidades />
      <Proceso />
      <Testimonios />
      <Comparacion />
      <CtaFinal />
      <Footer />
    </main>
  )
}
