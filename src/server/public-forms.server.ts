// Gravação do contato e da newsletter, os únicos formulários abertos ao público.
import { createHmac } from 'node:crypto'
import {
  clientIp,
  overLimit,
  parseContact,
  parseSubscription,
} from '../lib/public-forms'
import { assertSameOrigin } from './auth.server'
import { check, db } from './db.server'
import { verifyTurnstile } from './turnstile.server'

export type FormResult = 'sent' | 'invalid' | 'robot' | 'limit' | 'failed'

type Kind = 'contato' | 'newsletter'

const HOUR = 3_600_000

async function countSince(kind: Kind, origin?: string) {
  const since = new Date(Date.now() - HOUR).toISOString()
  let query = db()
    .from('envios')
    .select('id', { count: 'exact', head: true })
    .eq('tipo', kind)
    .gte('criado_em', since)
  if (origin) query = query.eq('origem', origin)
  const result = await query
  check(result)
  return result.count ?? 0
}

async function register(kind: Kind, ip: string) {
  // O IP não é guardado: só um código que não permite recuperá-lo.
  const origin = createHmac('sha256', process.env.SUPABASE_SECRET_KEY ?? '')
    .update(ip)
    .digest('hex')
  const [mine, all] = await Promise.all([
    countSince(kind, origin),
    countSince(kind),
  ])
  if (overLimit(mine, all)) return false
  const yesterday = new Date(Date.now() - 24 * HOUR).toISOString()
  check(await db().from('envios').delete().lt('criado_em', yesterday))
  check(await db().from('envios').insert({ tipo: kind, origem: origin }))
  return true
}

async function receive<T>(
  request: Request,
  kind: Kind,
  parse: (form: FormData) => T | null,
  save: (values: T) => Promise<void>,
): Promise<FormResult> {
  assertSameOrigin(request)
  if (Number(request.headers.get('Content-Length')) > 50_000) return 'invalid'
  try {
    const form = await request.formData()
    const values = parse(form)
    if (!values) return 'invalid'
    const ip = clientIp(request.headers)
    const token = String(form.get('cf-turnstile-response') ?? '')
    if (!(await verifyTurnstile(token, ip))) return 'robot'
    if (!(await register(kind, ip))) return 'limit'
    await save(values)
    return 'sent'
  } catch (error) {
    console.error(error)
    return 'failed'
  }
}

export const receiveContact = (request: Request) =>
  receive(request, 'contato', parseContact, async (values) => {
    check(
      await db()
        .from('mensagens')
        .insert({ ...values, telefone: values.telefone || null }),
    )
  })

export const receiveSubscription = (request: Request) =>
  receive(request, 'newsletter', parseSubscription, async (email) => {
    const result = await db().from('inscritos').insert({ email })
    // E-mail repetido responde igual a um novo, para não revelar quem está na lista.
    if (result.error?.code !== '23505') check(result)
  })
