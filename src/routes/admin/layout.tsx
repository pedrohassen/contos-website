import { data, Form, isRouteErrorResponse, Outlet } from 'react-router'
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
      <main className="wrap py-10">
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
