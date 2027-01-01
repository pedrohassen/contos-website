import { data, Form, isRouteErrorResponse, NavLink, Outlet } from 'react-router'
import { LoginForm } from '../../components/LoginForm'
import { texts } from '../../content/texts'
import { requireAdmin } from '../../server/auth.server'
import type { Route } from './+types/layout'

export async function loader({ request }: Route.LoaderArgs) {
  const { email, headers } = await requireAdmin(request)
  return data({ email }, { headers })
}

export const meta = () => [
  { title: texts.admin.title },
  { name: 'robots', content: 'noindex' },
]

const navClass = ({ isActive }: { isActive: boolean }) =>
  `py-2 ${isActive ? 'text-accent' : ''}`

export default function AdminLayout({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-screen bg-page">
      <header className="bg-band py-4">
        <div className="wrap flex flex-wrap items-center justify-between gap-3">
          <p className="font-title text-2xl uppercase">{texts.admin.title}</p>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="text-muted">{loaderData.email}</span>
            <a href="/" className="py-1 underline underline-offset-4">
              {texts.admin.home}
            </a>
            <Form method="post" action="/admin/sair">
              <button type="submit" className="cursor-pointer py-1">
                {texts.admin.logout}
              </button>
            </Form>
          </div>
        </div>
      </header>
      <nav className="wrap flex flex-wrap gap-x-6 pt-4 text-sm uppercase">
        <NavLink to="/admin" end className={navClass}>
          {texts.admin.nav.home}
        </NavLink>
        <NavLink to="/admin/contos" className={navClass}>
          {texts.admin.nav.stories}
        </NavLink>
        <NavLink to="/admin/livros" className={navClass}>
          {texts.admin.nav.books}
        </NavLink>
        <NavLink to="/admin/gibis" className={navClass}>
          {texts.admin.nav.comics}
        </NavLink>
        <NavLink to="/admin/mensagens" className={navClass}>
          {texts.admin.nav.messages}
        </NavLink>
        <NavLink to="/admin/newsletter" className={navClass}>
          {texts.admin.nav.newsletter}
        </NavLink>
        <NavLink to="/admin/config" className={navClass}>
          {texts.admin.nav.settings}
        </NavLink>
      </nav>
      <main className="wrap py-8">
        <Outlet />
      </main>
    </div>
  )
}

// Sem acesso (403), a própria página de recusa oferece o login.
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 403) return <LoginForm />
  throw error
}
