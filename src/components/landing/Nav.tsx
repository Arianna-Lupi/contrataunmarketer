import config from '@payload-config'
import { getPayload } from 'payload'

export async function Nav() {
  const payload = await getPayload({ config })
  const navFooter = await payload.findGlobal({ slug: 'nav-footer' })

  return (
    <div className="nav">
      <div className="nav-inner">
        <a href="#" className="logo">
          {navFooter.logoPrefix}
          <span>{navFooter.logoAccent}</span>
        </a>
        <ul className="nav-links">
          {(navFooter.navLinks ?? []).map((link, i) => (
            <li key={i}>
              <a href={link.href ?? '#'}>{link.label}</a>
            </li>
          ))}
        </ul>
        <div className="nav-cta">
          <a href={navFooter.ctaSecondaryHref ?? '#'} className="btn btn-ghost">
            {navFooter.ctaSecondaryLabel}
          </a>
          <a href={navFooter.ctaPrimaryHref ?? '#'} className="btn btn-solid">
            {navFooter.ctaPrimaryLabel}
          </a>
        </div>
      </div>
    </div>
  )
}
