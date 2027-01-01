// Política de segurança de conteúdo: só roda script do próprio site, com o
// código da página, e do antispam.
const CLOUDFLARE = 'https://challenges.cloudflare.com'

export function contentSecurityPolicy(nonce: string, supabaseUrl = '') {
  const storage = supabaseUrl ? new URL(supabaseUrl).origin : ''
  const rules = {
    'default-src': ["'self'"],
    'script-src': ["'self'", `'nonce-${nonce}'`, CLOUDFLARE],
    // O corte das imagens e o editor usam estilos escritos na própria página.
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', storage],
    'font-src': ["'self'", 'data:'],
    // O backup baixa as imagens direto do armazenamento.
    'connect-src': ["'self'", storage],
    'frame-src': [CLOUDFLARE],
    // O login com Google sai de um formulário e passa pelo Supabase.
    'form-action': ["'self'", storage, 'https://accounts.google.com'],
    'frame-ancestors': ["'none'"],
    'base-uri': ["'self'"],
    'object-src': ["'none'"],
  }
  return Object.entries(rules)
    .map(([name, values]) => `${name} ${values.filter(Boolean).join(' ')}`)
    .join('; ')
}
