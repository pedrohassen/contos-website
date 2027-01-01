import { redirect } from 'react-router'
import { assertSameOrigin, authClient } from '../../server/auth.server'
import type { Route } from './+types/logout'

export const loader = () => redirect('/admin')

export async function action({ request }: Route.ActionArgs) {
  assertSameOrigin(request)
  const { client, headers } = authClient(request)
  await client.auth.signOut()
  throw redirect('/admin/entrar', { headers })
}
