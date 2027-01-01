import { data } from 'react-router'
import { parseSettings } from '../../lib/forms'
import { saveSettings } from '../../server/admin-settings.server'
import { requireAdmin } from '../../server/auth.server'
import type { Route } from './+types/api-settings'

export async function action({ request }: Route.ActionArgs) {
  const { headers } = await requireAdmin(request)
  const { values, error } = parseSettings(await request.formData())
  if (!error) await saveSettings(values)
  return data({ error }, { headers })
}
