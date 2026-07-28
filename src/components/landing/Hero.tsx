import config from '@payload-config'
import { getPayload } from 'payload'

export async function Hero() {
  const payload = await getPayload({ config })
  const hero = await payload.findGlobal({ slug: 'hero' })

  return (
    <header className="hero">
      <div className="shell">
        <div className="hero-grid">
          <div>
            <div className="kicker">{hero.kicker}</div>
            <h1>
              {hero.headline} <em>{hero.headlineAccent}</em>
            </h1>
            <p className="hero-sub">{hero.subcopy}</p>
            <div className="hero-ctas">
              <a href={hero.ctaPrimaryHref ?? '#'} className="btn btn-solid btn-lg">
                {hero.ctaPrimaryLabel}
              </a>
              <a href={hero.ctaSecondaryHref ?? '#'} className="btn btn-ghost btn-lg">
                {hero.ctaSecondaryLabel}
              </a>
            </div>
          </div>
          <aside className="hero-aside">
            {(hero.guarantees ?? []).map((item, i) => (
              <div className="aside-item" key={i}>
                <span className="aside-num">{item.number}</span>
                <h5>{item.title}</h5>
                <p>{item.description}</p>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </header>
  )
}
