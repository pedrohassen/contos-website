import { requireAdmin } from './auth.server'

// "Ver como vai ficar": o cookie só pede; quem decide é a sessão. Sem login
// autorizado, o visitante continua vendo apenas o que está publicado.
export const PREVIEW_COOKIE = 'previa'

export async function previewing(request: Request) {
  const cookies = request.headers.get('Cookie') ?? ''
  if (!new RegExp(`(^|;\\s*)${PREVIEW_COOKIE}=1`).test(cookies)) {
    return { preview: false, headers: undefined }
  }
  try {
    const { headers } = await requireAdmin(request)
    return { preview: true, headers }
  } catch {
    return { preview: false, headers: undefined }
  }
}
