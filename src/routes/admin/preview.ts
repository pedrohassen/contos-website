import { redirect } from 'react-router'
import { requireAdmin } from '../../server/auth.server'
import { PREVIEW_COOKIE } from '../../server/preview.server'
import type { Route } from './+types/preview'

export async function loader({ request }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  return redirect('/admin', { headers })
}

export async function action({ request }: Route.ActionArgs) {
  const { headers } = await requireAdmin(request)
  const form = await request.formData()
  const on = form.get('intent') === 'on'
  const next = String(form.get('next') ?? '/')
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  headers.append(
    'Set-Cookie',
    `${PREVIEW_COOKIE}=${on ? '1' : ''}; Path=/; HttpOnly; SameSite=Lax${secure}${on ? '' : '; Max-Age=0'}`,
  )
  // Só endereços do próprio site.
  throw redirect(/^\/(?![/\\])/.test(next) ? next : '/', { headers })
}
