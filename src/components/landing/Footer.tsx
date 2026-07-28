import config from '@payload-config'
import { getPayload } from 'payload'

export async function Footer() {
  const payload = await getPayload({ config })
  const navFooter = await payload.findGlobal({ slug: 'nav-footer' })

  return (
    <footer>
      <div className="footer-inner">
        <a href="#" className="logo">
          {navFooter.logoPrefix}
          <span>{navFooter.logoAccent}</span>
        </a>
        <nav className="footer-nav">
          {(navFooter.footerNavLinks ?? []).map((link, i) => (
            <a href={link.href ?? '#'} key={i}>
              {link.label}
            </a>
          ))}
        </nav>
        <p>{navFooter.copyrightText}</p>
      </div>
    </footer>
  )
}
