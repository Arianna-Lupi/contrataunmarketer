import type { Page } from '@/payload-types'

type ComparacionSectionBlockData = Extract<
  Page['layout'][number],
  { blockType: 'comparacionSection' }
>

export function Comparacion({ block }: { block: ComparacionSectionBlockData }) {
  return (
    <section>
      <div className="shell section" style={{ paddingTop: 0 }}>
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

        <div className="compare-wrap">
          <table>
            <thead>
              <tr>
                <th>{block.criterioColumnLabel}</th>
                {(block.columnHeaders ?? []).map((col, i) => (
                  <th key={i}>{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(block.rows ?? []).map((row, i) => (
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
