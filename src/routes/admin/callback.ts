import { redirect } from 'react-router'
import { allowedEmail, authClient } from '../../server/auth.server'
import type { Route } from './+types/callback'

export async function loader({ request }: Route.LoaderArgs) {
  const code = new URL(request.url).searchParams.get('code')
  const { client, headers } = authClient(request)
  // Conta fora da lista chega aqui com erro, porque o cadastro é fechado.
  if (!code) throw redirect('/admin/entrar?erro=denied')
  const { data, error } = await client.auth.exchangeCodeForSession(code)
  if (error) throw redirect('/admin/entrar?erro=google', { headers })
  if (!allowedEmail(data.user.email)) {
    await client.auth.signOut()
    throw redirect('/admin/entrar?erro=denied', { headers })
  }
  throw redirect('/admin', { headers })
}
