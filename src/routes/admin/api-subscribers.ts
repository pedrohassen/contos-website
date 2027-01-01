import { toCsv } from '../../lib/public-forms'
import { dayOf } from '../../lib/story-draft'
import { listSubscribers } from '../../server/admin-inbox.server'
import { requireAdmin } from '../../server/auth.server'
import type { Route } from './+types/api-subscribers'

export async function loader({ request }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  const rows = (await listSubscribers()).map((item) => [
    item.email,
    dayOf(new Date(item.consentiu_em)),
  ])
  headers.set('Content-Type', 'text/csv; charset=utf-8')
  headers.set(
    'Content-Disposition',
    `attachment; filename="inscritos-${dayOf(new Date())}.csv"`,
  )
  return new Response(toCsv([['email', 'cadastrado_em'], ...rows]), { headers })
}
