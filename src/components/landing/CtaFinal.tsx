import config from '@payload-config'
import { getPayload } from 'payload'

export async function CtaFinal() {
  const payload = await getPayload({ config })
  const cta = await payload.findGlobal({ slug: 'cta-final' })

  return (
    <section className="cta">
      <h2>
        {cta.headline}
        <br />
        <em>{cta.headlineAccent}</em>
      </h2>
      <p>{cta.subcopy}</p>
      <div className="cta-group">
        <a href={cta.ctaPrimaryHref ?? '#'} className="btn btn-white btn-lg">
          {cta.ctaPrimaryLabel}
        </a>
        <a href={cta.ctaSecondaryHref ?? '#'} className="btn btn-dark-ghost btn-lg">
          {cta.ctaSecondaryLabel}
        </a>
      </div>
    </section>
  )
}
