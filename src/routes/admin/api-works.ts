import { data } from 'react-router'
import { parseWork } from '../../lib/forms'
import {
  isTrashed,
  saveWork,
  setWorkStatus,
} from '../../server/admin-works.server'
import { requireAdmin } from '../../server/auth.server'
import { purge } from '../../server/purge.server'
import type { Route } from './+types/api-works'

export async function action({ request }: Route.ActionArgs) {
  const { headers } = await requireAdmin(request)
  const form = await request.formData()
  const type = form.get('type') === 'gibi' ? 'gibi' : 'livro'
  const number = Number(form.get('id'))
  const id = Number.isInteger(number) && number > 0 ? number : undefined
  const intent = form.get('intent')

  if (intent === 'publish' || intent === 'save') {
    const result = await saveWork(
      type,
      id,
      parseWork(form),
      intent === 'publish',
    )
    return data({ ...result, intent }, { headers })
  }
  if (id !== undefined && (intent === 'trash' || intent === 'restore')) {
    await setWorkStatus(type, id, intent === 'trash' ? 'ativo' : 'lixeira')
    return data({ id, intent }, { headers })
  }
  if (id !== undefined && intent === 'purge') {
    // Livro não apaga gibi: confere o tipo antes.
    if (await isTrashed(type, id)) await purge('obras', id)
    return data({ id, intent }, { headers })
  }
  throw data(null, { status: 400 })
}
