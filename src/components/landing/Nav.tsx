import { getNavFooter } from '@/lib/getNavFooter'

export async function Nav() {
  const navFooter = await getNavFooter()

  return (
    <div className="nav">
      <div className="nav-inner">
        <a href="#" className="logo">
          {navFooter.logoPrefix}
          <span>{navFooter.logoAccent}</span>
        </a>
        <input type="checkbox" id="nav-toggle" className="nav-toggle-checkbox" />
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
        <label htmlFor="nav-toggle" className="nav-toggle-label" aria-label="Abrir menú">
          <span></span>
          <span></span>
          <span></span>
        </label>
      </div>
    </div>
  )
}
