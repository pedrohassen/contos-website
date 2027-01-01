import { redirect } from 'react-router'
import { assertSameOrigin, authClient } from '../../server/auth.server'
import type { Route } from './+types/google'

export const loader = () => redirect('/admin/entrar')

// Manda para o Google, que devolve em /admin/auth/callback.
export async function action({ request }: Route.ActionArgs) {
  assertSameOrigin(request)
  const { client, headers } = authClient(request)
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${new URL(request.url).origin}/admin/auth/callback`,
      queryParams: { prompt: 'select_account' },
    },
  })
  if (error || !data.url) throw redirect('/admin/entrar?erro=google')
  throw redirect(data.url, { headers })
}
