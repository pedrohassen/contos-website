import { requireAdmin } from '../../server/auth.server'
import { imageUrl } from '../../server/db.server'
import { saveImage } from '../../server/images.server'
import type { Route } from './+types/api-images'

export async function action({ request }: Route.ActionArgs) {
  const { headers } = await requireAdmin(request)
  const form = await request.formData().catch(() => null)
  const grande = form?.get('grande')
  const mini = form?.get('mini')
  const key =
    grande instanceof Blob && mini instanceof Blob
      ? await saveImage({ grande, mini })
      : null
  if (!key) {
    return Response.json({ error: 'invalid' }, { status: 400, headers })
  }
  return Response.json({ key, url: imageUrl(key, 'grande') }, { headers })
}
