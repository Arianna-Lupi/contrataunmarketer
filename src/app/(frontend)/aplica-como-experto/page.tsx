import config from '@payload-config'
import { getPayload } from 'payload'

import { Nav } from '@/components/landing/Nav'
import { Footer } from '@/components/landing/Footer'

import { ApplyForm } from './ApplyForm'

// Evita que `next build` intente ejecutar los fetches de Payload en build-time
// (mismo motivo por el que /contratar, /especialistas y la home ya son dinámicas).
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Aplica como experto · ContrataUnMarketer',
  description: 'Súmate a la base de talento validada de ContrataUnMarketer.',
}

export default async function AplicaComoExpertoPage() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'especialidades', sort: 'order', limit: 100 })
  const especialidades = docs.map((doc) => ({ id: String(doc.id), name: doc.name }))

  return (
    <main>
      <Nav />
      <section id="aplica-como-experto" className="section lead-section">
        <div className="shell lead-shell">
          <div className="lead-intro">
            <div className="kicker">Súmate a la base de talento</div>
            <h1 className="section-title">Aplica como especialista validado</h1>
            <p className="section-sub">
              Cuéntanos tu especialidad y tu portfolio. Revisamos cada aplicación manualmente
              antes de sumarte a la base de talento.
            </p>
          </div>
          <div className="lead-card">
            <ApplyForm especialidades={especialidades} />
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
