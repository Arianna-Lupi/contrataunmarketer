import type { Page } from '@/payload-types'

type ProcesoSectionBlockData = Extract<Page['layout'][number], { blockType: 'procesoSection' }>

export function Proceso({ block }: { block: ProcesoSectionBlockData }) {
  return (
    <section id="como-funciona" className="process-band">
      <div className="shell section">
        <div className="section-head">
          <div className="section-label">
            <b>{block.sectionNumber}</b>
            {block.sectionLabel}
          </div>
          <div>
            <h2 className="section-title">{block.title}</h2>
            <p className="section-sub">{block.subtitle}</p>
          </div>
        </div>

        <div className="steps">
          {(block.steps ?? []).map((step, i) => (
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
