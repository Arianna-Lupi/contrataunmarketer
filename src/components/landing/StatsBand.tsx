import type { Page } from '@/payload-types'

type StatsBandBlockData = Extract<Page['layout'][number], { blockType: 'statsBand' }>

export function StatsBand({ block }: { block: StatsBandBlockData }) {
  return (
    <div className="shell">
      <div className="stats">
        {(block.stats ?? []).map((stat, i) => (
          <div className="stat" key={i}>
            <div className="stat-num">
              {stat.value}
              <sup>{stat.suffix}</sup>
            </div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
