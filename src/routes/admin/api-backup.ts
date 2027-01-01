import { backupData, markBackup } from '../../server/admin-settings.server'
import { requireAdmin } from '../../server/auth.server'
import type { Route } from './+types/api-backup'

export async function loader({ request }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  return Response.json(await backupData(), { headers })
}

// Só depois que o arquivo foi baixado.
export async function action({ request }: Route.ActionArgs) {
  const { headers } = await requireAdmin(request)
  await markBackup()
  return Response.json({ ok: true }, { headers })
}
