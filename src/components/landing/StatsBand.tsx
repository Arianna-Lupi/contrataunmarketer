import config from '@payload-config'
import { getPayload } from 'payload'

export async function StatsBand() {
  const payload = await getPayload({ config })
  const statsBand = await payload.findGlobal({ slug: 'stats-band' })

  return (
    <div className="shell">
      <div className="stats">
        {(statsBand.stats ?? []).map((stat, i) => (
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
