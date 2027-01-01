import { NavLink } from 'react-router'
import { texts } from '../content/texts'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `hover:text-accent block py-3 text-sm uppercase md:py-1 ${isActive ? 'text-accent' : ''}`

const NavLinks = () =>
  texts.nav.map((item) => (
    <li key={item.to}>
      <NavLink to={item.to} end={item.to === '/'} className={linkClass}>
        {item.label}
      </NavLink>
    </li>
  ))

export function Header({ pathname }: { pathname: string }) {
  return (
    <header
      className={`z-20 ${pathname === '/' ? 'md:absolute md:inset-x-0 md:bg-transparent' : 'md:bg-page'} bg-band`}
    >
      <nav aria-label={texts.mainNav} className="wrap">
        <ul className="hidden justify-center gap-7 py-8 md:flex">
          <NavLinks />
        </ul>
        {/* <details> abre e fecha sem JavaScript; a chave fecha o menu ao trocar de página. */}
        <details key={pathname} className="group md:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-end gap-3 py-4 text-sm uppercase">
            {texts.menu}
            <span aria-hidden="true" className="grid w-6 gap-1.5">
              <span className="h-0.5 bg-current" />
              <span className="h-0.5 bg-current" />
              <span className="h-0.5 bg-current" />
            </span>
          </summary>
          <ul className="pb-4">
            <NavLinks />
          </ul>
        </details>
      </nav>
    </header>
  )
}
