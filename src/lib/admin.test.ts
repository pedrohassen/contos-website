import { describe, expect, it } from 'vitest'
import { isAllowed, isSameOrigin } from './admin'

describe('isAllowed', () => {
  it('aceita só e-mails da lista, sem ligar para maiúsculas', () => {
    expect(isAllowed('A@x.com', 'b@x.com, a@X.com')).toBe(true)
    expect(isAllowed('c@x.com', 'a@x.com')).toBe(false)
  })

  it('nega quando falta lista ou e-mail', () => {
    expect(isAllowed('a@x.com')).toBe(false)
    expect(isAllowed('a@x.com', '')).toBe(false)
    expect(isAllowed('', ',')).toBe(false)
    expect(isAllowed(undefined, 'a@x.com')).toBe(false)
  })
})

describe('isSameOrigin', () => {
  const from = (origin?: string) =>
    new Request('https://site.test/admin/sair', {
      method: 'POST',
      headers: origin ? { Origin: origin } : {},
    })

  it('recusa outra origem ou origem ausente', () => {
    expect(isSameOrigin(from('https://site.test'))).toBe(true)
    expect(isSameOrigin(from('https://outro.test'))).toBe(false)
    expect(isSameOrigin(from())).toBe(false)
  })
})
