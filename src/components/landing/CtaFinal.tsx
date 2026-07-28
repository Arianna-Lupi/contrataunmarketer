import type { Page } from '@/payload-types'

type CtaFinalBlockData = Extract<Page['layout'][number], { blockType: 'ctaFinal' }>

export function CtaFinal({ block }: { block: CtaFinalBlockData }) {
  return (
    <section className="cta">
      <h2>
        {block.headline}
        <br />
        <em>{block.headlineAccent}</em>
      </h2>
      <p>{block.subcopy}</p>
      <div className="cta-group">
        <a href={block.ctaPrimaryHref ?? '#'} className="btn btn-white btn-lg">
          {block.ctaPrimaryLabel}
        </a>
        <a href={block.ctaSecondaryHref ?? '#'} className="btn btn-dark-ghost btn-lg">
          {block.ctaSecondaryLabel}
        </a>
      </div>
    </section>
  )
}
