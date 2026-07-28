import config from '@payload-config'
import { getPayload } from 'payload'

export async function Comparacion() {
  const payload = await getPayload({ config })
  const section = await payload.findGlobal({ slug: 'comparacion-section' })

  return (
    <section>
      <div className="shell section" style={{ paddingTop: 0 }}>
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

        <div className="compare-wrap">
          <table>
            <thead>
              <tr>
                <th>{section.criterioColumnLabel}</th>
                {(section.columnHeaders ?? []).map((col, i) => (
                  <th key={i}>{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(section.rows ?? []).map((row, i) => (
                <tr key={i}>
                  <td>{row.criterio}</td>
                  {(row.cells ?? []).map((cell, j) => (
                    <td key={j}>
                      {cell.icon === 'check' && <span className="check">✓</span>}
                      {cell.icon === 'cross' && <span className="cross">—</span>}
                      {cell.text}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
