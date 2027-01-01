import { redirect } from 'react-router'
import { LoginForm } from '../../components/LoginForm'
import { texts } from '../../content/texts'
import {
  allowedEmail,
  assertSameOrigin,
  authClient,
} from '../../server/auth.server'
import type { Route } from './+types/login'

export const meta = () => [
  { title: texts.admin.login.title },
  { name: 'robots', content: 'noindex' },
]

const ERRORS = ['credentials', 'denied', 'google'] as const

export function loader({ request }: Route.LoaderArgs) {
  const asked = new URL(request.url).searchParams.get('erro')
  return { error: ERRORS.find((item) => item === asked) }
}

export async function action({ request }: Route.ActionArgs) {
  assertSameOrigin(request)
  const form = await request.formData()
  const { client, headers } = authClient(request)
  const { data, error } = await client.auth.signInWithPassword({
    email: String(form.get('email') ?? ''),
    password: String(form.get('senha') ?? ''),
  })
  if (error) return { error: 'credentials' as const }
  if (!allowedEmail(data.user.email)) {
    await client.auth.signOut()
    return { error: 'denied' as const }
  }
  throw redirect('/admin', { headers })
}

export default function Login({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  return <LoginForm error={actionData?.error ?? loaderData.error} />
}
