import config from '@payload-config'
import { getPayload } from 'payload'
import type { Page } from '@/payload-types'

type EspecialidadesSectionBlockData = Extract<
  Page['layout'][number],
  { blockType: 'especialidadesSection' }
>

export async function Especialidades({ block }: { block: EspecialidadesSectionBlockData }) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'especialidades', limit: 100 })

  return (
    <section id="especialidades">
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
          {(block.tags ?? []).map((tag, i) => (
            <span className="tag" key={i}>
              {tag.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
