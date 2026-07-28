import config from '@payload-config'
import { getPayload } from 'payload'

export async function Testimonios() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'testimonios', sort: 'order', limit: 10 })
  const section = await payload.findGlobal({ slug: 'testimonios-section' })

  return (
    <section id="resultados">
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

        <div className="testi-grid">
          {docs.map((testi) => (
            <div className="testi" key={testi.id}>
              <div>
                <span className="testi-result">{testi.resultLabel}</span>
                <p className="testi-text">&quot;{testi.quote}&quot;</p>
              </div>
              <div className="testi-author">
                <div className="avatar">{testi.authorInitials}</div>
                <div>
                  <div className="author-name">{testi.authorName}</div>
                  <div className="author-role">{testi.authorRole}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
