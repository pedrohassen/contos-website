import { describe, expect, it } from 'vitest'
import {
  htmlToText,
  parseSettings,
  parseWork,
  textToHtml,
  workError,
} from './forms'

const form = (values: Record<string, string>) => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

describe('livros e gibis', () => {
  it('só aceita link https', () => {
    const input = parseWork(form({ title: 'a', buttonUrl: 'javascript:x' }))
    expect(workError(input, true)).toBe('url')
    expect(workError(parseWork(form({})), false)).toBe('title')
  })

  it('a sinopse vira parágrafos sem aceitar HTML', () => {
    const html = textToHtml('um <b>\n\ndois')
    expect(html).toBe('<p>um &lt;b&gt;</p><p>dois</p>')
    expect(htmlToText(html)).toBe('um <b>\n\ndois')
  })
})

describe('configurações', () => {
  it('confere e-mail, link e a descrição da foto', () => {
    expect(parseSettings(form({ email: 'x' })).error).toBe('email')
    expect(parseSettings(form({ facebook: 'http://a.b' })).error).toBe('url')
    expect(parseSettings(form({ image: 'k' })).error).toBe('alt')
    const other = parseSettings(form({ fonte: 'x', efeito_vermelha: 'rara' }))
    expect(other.values).toMatchObject({ fonte: '', efeito_vermelha: 'rara' })
    const ok = parseSettings(form({ nome: ' A ', efeito_barra: 'sim' }))
    expect(ok.error).toBeNull()
    expect(ok.values).toMatchObject({
      nome: 'A',
      efeito_barra: 'sim',
      efeito_tremer: 'nao',
    })
  })
})
