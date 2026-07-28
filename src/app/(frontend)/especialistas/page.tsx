import config from '@payload-config'
import { getPayload } from 'payload'

import { Nav } from '@/components/landing/Nav'
import { Footer } from '@/components/landing/Footer'
import type { Especialidade, Especialista, Media } from '@/payload-types'

// Evita que `next build` intente ejecutar los fetches de Payload en build-time
// (mismo motivo por el que /contratar y la home ya son dinámicas).
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Especialistas validados · ContrataUnMarketer',
  description: 'Especialistas de marketing, desarrollo y automatización con IA validados en LATAM.',
}

function getInitials(nombre: string): string {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}

export default async function EspecialistasPage() {
  const payload = await getPayload({ config })

  const [{ docs: especialidades }, { docs: especialistas }] = await Promise.all([
    payload.find({ collection: 'especialidades', sort: 'order', limit: 100 }),
    payload.find({ collection: 'especialistas', sort: 'nombre', limit: 200, depth: 1 }),
  ])

  const grupos = especialidades
    .map((especialidad: Especialidade) => {
      const miembros = especialistas.filter((esp: Especialista) => {
        const especialidadId =
          typeof esp.especialidad === 'object' && esp.especialidad !== null
            ? esp.especialidad.id
            : esp.especialidad
        return String(especialidadId) === String(especialidad.id)
      })
      return { especialidad, miembros }
    })
    .filter((grupo) => grupo.miembros.length > 0)

  return (
    <main>
      <Nav />
      <section id="especialistas" className="section especialistas-section">
        <div className="shell">
          <div className="lead-intro">
            <div className="kicker">Base de talento validada</div>
            <h1 className="section-title">Especialistas disponibles ahora</h1>
            <p className="section-sub">
              Especialistas de marketing, desarrollo y automatización con IA validados en LATAM,
              agrupados por especialidad.
            </p>
          </div>

          {especialistas.length === 0 ? (
            <p className="especialistas-empty">
              Pronto vamos a publicar los primeros especialistas validados.
            </p>
          ) : (
            grupos.map((grupo) => (
              <div className="especialistas-grupo" key={grupo.especialidad.id}>
                <h2 className="especialistas-grupo-title">{grupo.especialidad.name}</h2>
                <div className="especialistas-grid">
                  {grupo.miembros.map((esp: Especialista) => {
                    const fotoDoc =
                      typeof esp.foto === 'object' && esp.foto !== null ? (esp.foto as Media) : null
                    return (
                      <div className="especialista-card" key={esp.id}>
                        {fotoDoc && fotoDoc.url ? (
                          <img
                            className="especialista-photo"
                            src={fotoDoc.url}
                            alt={fotoDoc.alt || esp.nombre}
                          />
                        ) : (
                          <div className="especialista-photo" aria-label={esp.nombre}>
                            {getInitials(esp.nombre)}
                          </div>
                        )}
                        <div className="especialista-name">{esp.nombre}</div>
                        <span
                          className={
                            esp.disponibilidad === 'disponible'
                              ? 'especialista-badge badge-disponible'
                              : 'especialista-badge badge-ocupado'
                          }
                        >
                          {esp.disponibilidad === 'disponible' ? 'Disponible' : 'Ocupado'}
                        </span>
                        <p className="especialista-bio">{esp.bioCorta}</p>
                        <div className="tags-wrap">
                          {(esp.skills ?? []).map((skill, i) => (
                            <span className="tag" key={skill.id ?? i}>
                              {skill.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
      <Footer />
    </main>
  )
}
