import config from '@payload-config'
import { getPayload } from 'payload'

export async function Especialidades() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'especialidades', sort: 'order', limit: 100 })
  const section = await payload.findGlobal({ slug: 'especialidades-section' })

  return (
    <section id="especialidades">
      <div className="shell section">
        <div className="section-head">
          <div className="section-label">
            <b>{section.sectionNumber}</b>
            {section.sectionLabel}
          </div>
          <div>
            <h2 className="section-title">{section.title}</h2>
            <p className="section-sub">{section.subtitle}</p>
          </div>
        </div>

        <div className="roles">
          {docs.map((role) => (
            <div className="role-row" key={role.id}>
              <span className="role-idx">{String(role.order).padStart(2, '0')}</span>
              <span className="role-name">{role.name}</span>
              <span className="role-desc">{role.description}</span>
              <span className="role-arrow">→</span>
            </div>
          ))}
        </div>

        <div className="tags-wrap">
          {(section.tags ?? []).map((tag, i) => (
            <span className="tag" key={i}>
              {tag.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
