import config from '@payload-config'
import { getPayload } from 'payload'
import type { Page } from '@/payload-types'

type TestimoniosSectionBlockData = Extract<
  Page['layout'][number],
  { blockType: 'testimoniosSection' }
>

export async function Testimonios({ block }: { block: TestimoniosSectionBlockData }) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'testimonios', limit: 10 })

  return (
    <section id="resultados">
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
