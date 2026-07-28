import config from '@payload-config'
import { getPayload } from 'payload'

import { Nav } from '@/components/landing/Nav'
import { Footer } from '@/components/landing/Footer'

import { LeadForm } from './LeadForm'

// Evita que `next build` intente ejecutar los fetches de Payload en build-time
// (mismo motivo por el que la home ya es dinámica desde la Fase 1/2).
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Contratar un especialista · ContrataUnMarketer',
  description: 'Completa el formulario y te presentamos especialistas validados en menos de 48 horas.',
}

export default async function ContratarPage() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'especialidades', sort: 'order', limit: 100 })
  const especialidades = docs.map((doc) => ({ id: String(doc.id), name: doc.name }))

  return (
    <main>
      <Nav />
      <section id="contratar" className="section lead-section">
        <div className="shell lead-shell">
          <div className="lead-intro">
            <div className="kicker">Cuéntanos qué necesitas</div>
            <h1 className="section-title">Encuentra a tu especialista en menos de una semana</h1>
            <p className="section-sub">
              Completa el formulario y un especialista te contacta en menos de 24 horas para
              afinar el perfil.
            </p>
          </div>
          <div className="lead-card">
            <LeadForm especialidades={especialidades} />
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
