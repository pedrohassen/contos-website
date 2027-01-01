// Quem pode entrar no painel. Sem lista configurada, ninguém entra.
export function isAllowed(email: unknown, list = '') {
  if (typeof email !== 'string' || !email) return false
  const allowed = list
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
  return allowed.includes(email.toLowerCase())
}

// Toda gravação precisa vir de uma página do próprio site.
export const isSameOrigin = (request: Request) =>
  request.headers.get('Origin') === new URL(request.url).origin
