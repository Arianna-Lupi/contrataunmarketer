import { Nav } from '@/components/landing/Nav'
import { Hero } from '@/components/landing/Hero'
import { Footer } from '@/components/landing/Footer'

// Evita que `next build` intente ejecutar los fetches de Payload en build-time
// (mismo motivo por el que /admin y /api ya son dinámicas desde la Fase 1).
export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <main>
      <Nav />
      <Hero />
      <Footer />
    </main>
  )
}
