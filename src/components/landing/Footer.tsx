import { getNavFooter } from '@/lib/getNavFooter'

export async function Footer() {
  const navFooter = await getNavFooter()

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
