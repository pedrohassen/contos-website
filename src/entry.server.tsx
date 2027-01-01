import { randomBytes } from 'node:crypto'
import { handleRequest } from '@vercel/react-router/entry.server'
import type { AppLoadContext, EntryContext } from 'react-router'
import { contentSecurityPolicy } from './lib/csp'

export default async function entry(
  request: Request,
  status: number,
  headers: Headers,
  context: EntryContext,
  loadContext: AppLoadContext,
) {
  const nonce = randomBytes(16).toString('base64')
  // Em desenvolvimento o Vite injeta scripts próprios, sem o código da página.
  if (import.meta.env.PROD) {
    headers.set(
      'Content-Security-Policy',
      contentSecurityPolicy(nonce, process.env.SUPABASE_URL),
    )
  }
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  return handleRequest(request, status, headers, context, loadContext, {
    nonce,
  })
}
