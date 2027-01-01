// Antispam da Cloudflare. Em desenvolvimento, sem chaves configuradas, usa as
// chaves de teste; em produção, sem chaves, nenhum envio é aceito.
const TEST_SITE_KEY = '1x00000000000000000000AA'
const TEST_SECRET = '1x0000000000000000000000000000000AA'

export const turnstileSiteKey = () =>
  process.env.TURNSTILE_SITE_KEY || (import.meta.env.DEV ? TEST_SITE_KEY : '')

export async function verifyTurnstile(token: string, ip: string) {
  const secret =
    process.env.TURNSTILE_SECRET_KEY || (import.meta.env.DEV ? TEST_SECRET : '')
  if (!secret || !token || token.length > 2048) return false
  try {
    const response = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        body: new URLSearchParams({
          secret,
          response: token,
          ...(ip !== 'local' && { remoteip: ip }),
        }),
        signal: AbortSignal.timeout(10_000),
      },
    )
    const result = (await response.json()) as { success?: boolean }
    return result.success === true
  } catch {
    return false
  }
}
