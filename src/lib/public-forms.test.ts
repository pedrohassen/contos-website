import { describe, expect, it } from 'vitest'
import {
  clientIp,
  LIMITS,
  overLimit,
  parseContact,
  parseSubscription,
  toCsv,
} from './public-forms'

const form = (values: Record<string, string>) => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

const message = {
  nome: 'Ana',
  email: 'ana@exemplo.com',
  assunto: 'Oi',
  mensagem: 'Olá',
}

describe('formulários públicos', () => {
  it('confere campos obrigatórios e tamanhos', () => {
    expect(parseContact(form(message))?.nome).toBe('Ana')
    expect(parseContact(form({ ...message, email: 'ana' }))).toBeNull()
    expect(parseContact(form({ ...message, nome: ' ' }))).toBeNull()
    const long = { ...message, mensagem: 'a'.repeat(5001) }
    expect(parseContact(form(long))).toBeNull()
    expect(parseSubscription(form({ email: ' A@B.co ' }))).toBe('a@b.co')
  })

  it('limita os envios', () => {
    expect(overLimit(LIMITS.mine - 1, 0)).toBe(false)
    expect(overLimit(LIMITS.mine, 0)).toBe(true)
    expect(overLimit(0, LIMITS.all)).toBe(true)
  })

  it('identifica o endereço e não gera fórmula no CSV', () => {
    const headers = new Headers({ 'x-forwarded-for': '1.2.3.4, 5.6.7.8' })
    expect(clientIp(headers)).toBe('1.2.3.4')
    expect(toCsv([['=1+1', 'a"b']])).toBe('\uFEFF"\'=1+1";"a""b"')
  })
})
