import config from '@payload-config'
import { getPayload } from 'payload'

export async function Proceso() {
  const payload = await getPayload({ config })
  const section = await payload.findGlobal({ slug: 'proceso-section' })

  return (
    <section id="como-funciona" className="process-band">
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

        <div className="steps">
          {(section.steps ?? []).map((step, i) => (
            <div className="step" key={i}>
              <div className="step-time">{step.time}</div>
              <h4>{step.title}</h4>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
