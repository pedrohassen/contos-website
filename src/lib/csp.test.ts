import { describe, expect, it } from 'vitest'
import { contentSecurityPolicy } from './csp'

describe('política de segurança', () => {
  it('não libera script solto e ninguém pode colocar o site em moldura', () => {
    const csp = contentSecurityPolicy('abc', 'https://x.supabase.co/rest')
    const scripts = csp
      .split('; ')
      .find((rule) => rule.startsWith('script-src'))
    expect(scripts).toContain("'nonce-abc'")
    expect(scripts).not.toContain('unsafe')
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain('https://x.supabase.co ')
    expect(csp).not.toContain('/rest')
  })
})
