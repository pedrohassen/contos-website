import { data } from 'react-router'
import { remove, setRead } from '../../server/admin-inbox.server'
import { requireAdmin } from '../../server/auth.server'
import type { Route } from './+types/api-inbox'

export async function action({ request }: Route.ActionArgs) {
  const { headers } = await requireAdmin(request)
  const form = await request.formData()
  const id = Number(form.get('id'))
  const intent = form.get('intent')
  if (!Number.isInteger(id) || id <= 0) throw data(null, { status: 400 })

  if (intent === 'read' || intent === 'unread') {
    await setRead(id, intent === 'read')
  } else if (intent === 'delete-message') {
    await remove('mensagens', id)
  } else if (intent === 'delete-subscriber') {
    await remove('inscritos', id)
  } else {
    throw data(null, { status: 400 })
  }
  return data({ ok: true }, { headers })
}
