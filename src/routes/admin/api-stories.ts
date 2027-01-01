import { parseDraft } from '../../lib/story-draft'
import * as stories from '../../server/admin-stories.server'
import { requireAdmin } from '../../server/auth.server'
import { purge } from '../../server/purge.server'
import type { Route } from './+types/api-stories'

export async function action({ request }: Route.ActionArgs) {
  const { headers } = await requireAdmin(request)
  const body = await request.json().catch(() => null)
  const id =
    Number.isInteger(body?.id) && body.id > 0 ? Number(body.id) : undefined
  const draft = parseDraft(body?.draft)
  const reply = (result: object, status = 200) =>
    Response.json(result, { status, headers })
  const invalid = () => reply({ error: 'invalid' }, 400)

  if (body?.intent === 'save' || body?.intent === 'publish') {
    if (!draft) return invalid()
    const result =
      body.intent === 'save'
        ? await stories.saveDraft(id, draft)
        : await stories.publish(id, draft)
    if (!result) return reply({ error: 'missing' }, 404)
    return reply(result, 'error' in result ? 422 : 200)
  }

  if (id === undefined) return invalid()
  if (body.intent === 'trash') await stories.trash(id)
  else if (body.intent === 'restore') await stories.restore(id)
  else if (body.intent === 'discard') await stories.discard(id)
  else if (body.intent === 'purge') await purge('contos', id)
  else return invalid()
  return reply({ ok: true })
}
