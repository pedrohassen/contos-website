import {
  createServerClient,
  parseCookieHeader,
  serializeCookieHeader,
} from '@supabase/ssr'
import { data } from 'react-router'
import { isAllowed, isSameOrigin } from '../lib/admin'

// Senha, sessão e login com Google ficam por conta do Supabase Auth.
// A sessão vive em cookies que só o servidor lê (HttpOnly).
export function authClient(request: Request) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY
  // Sem configuração, ninguém entra.
  if (!url || !key) throw forbidden()

  const headers = new Headers({ 'Cache-Control': 'private, no-store' })
  const client = createServerClient(url, key, {
    cookies: {
      getAll: () =>
        parseCookieHeader(request.headers.get('Cookie') ?? '').map(
          ({ name, value }) => ({ name, value: value ?? '' }),
        ),
      setAll: (cookies) => {
        for (const { name, value, options } of cookies) {
          headers.append(
            'Set-Cookie',
            serializeCookieHeader(name, value, {
              ...options,
              path: '/',
              httpOnly: true,
              sameSite: 'lax',
              secure: new URL(request.url).protocol === 'https:',
            }),
          )
        }
      },
    },
  })
  return { client, headers }
}

const forbidden = () => data(null, { status: 403 })

export const allowedEmail = (email: unknown) =>
  isAllowed(email, process.env.ADMIN_EMAILS)

// Chamar no começo de TODO loader e action do painel: o React Router roda os
// loaders em paralelo, então a checagem da rota de cima não protege as de baixo.
export async function requireAdmin(request: Request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    assertSameOrigin(request)
  }
  const { client, headers } = authClient(request)
  const { data: session } = await client.auth.getClaims()
  const email = session?.claims.email
  if (!email || !allowedEmail(email)) throw forbidden()
  return { email, headers }
}

export function assertSameOrigin(request: Request) {
  if (!isSameOrigin(request)) throw forbidden()
}
