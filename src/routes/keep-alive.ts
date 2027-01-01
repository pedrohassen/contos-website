// Consulta diária agendada na Vercel: o plano grátis do banco pausa projetos
// parados. Só responde a quem tiver o segredo, que a Vercel envia sozinha.
import { isCron } from '../lib/cron'
import { check, db } from '../server/db.server'
import type { Route } from './+types/keep-alive'

export async function loader({ request }: Route.LoaderArgs) {
  if (!isCron(request.headers, process.env.CRON_SECRET)) {
    return new Response(null, { status: 401 })
  }
  check(await db().from('configuracoes').select('chave').limit(1))
  return new Response('ok', { headers: { 'Cache-Control': 'no-store' } })
}
