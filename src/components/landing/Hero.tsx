import type { Page } from '@/payload-types'

type HeroBlockData = Extract<Page['layout'][number], { blockType: 'hero' }>

export function Hero({ block }: { block: HeroBlockData }) {
  return (
    <header className="hero">
      <div className="shell">
        <div className="hero-grid">
          <div>
            <div className="kicker">{block.kicker}</div>
            <h1>
              {block.headline} <em>{block.headlineAccent}</em>
            </h1>
            <p className="hero-sub">{block.subcopy}</p>
            <div className="hero-ctas">
              <a href={block.ctaPrimaryHref ?? '#'} className="btn btn-solid btn-lg">
                {block.ctaPrimaryLabel}
              </a>
              <a href={block.ctaSecondaryHref ?? '#'} className="btn btn-ghost btn-lg">
                {block.ctaSecondaryLabel}
              </a>
            </div>
          </div>
          <aside className="hero-aside">
            {(block.guarantees ?? []).map((item, i) => (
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
