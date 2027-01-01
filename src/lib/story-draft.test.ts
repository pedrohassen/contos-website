import { describe, expect, it } from 'vitest'
import { cleanHtml } from '../server/sanitize.server'
import { slugify, uniqueSlug } from './slug'
import { isBlank, parseDraft, publishDate } from './story-draft'

describe('endereço do conto', () => {
  it('nasce do título, sem acentos', () => {
    expect(slugify('  A Porta — Número 3! ')).toBe('a-porta-numero-3')
    expect(uniqueSlug('a', ['a', 'a-2'])).toBe('a-3')
  })
})

describe('cleanHtml', () => {
  it('mantém itálico, negrito e travessão e tira o resto do Word', () => {
    const word =
      '<p class="MsoNormal" style="font-family:Calibri"><span style="color:red">— <b>Oi</b>, <i>você</i></span><o:p></o:p></p><p>&nbsp;</p>'
    expect(cleanHtml(word)).toBe('<p>— <strong>Oi</strong>, <em>você</em></p>')
  })

  it('remove scripts, links e eventos', () => {
    const attack =
      '<p onclick="x()">a<img src=x onerror=y><a href="javascript:z">b</a></p><script>c</script>'
    expect(cleanHtml(attack)).toBe('<p>ab</p>')
  })
})

describe('rascunho', () => {
  it('limita o que chega do navegador', () => {
    const draft = parseDraft({ title: 'x'.repeat(999), featured: 'sim' })
    expect(draft?.title).toHaveLength(150)
    expect(draft?.featured).toBe(false)
    expect(parseDraft(null)).toBeNull()
    expect(isBlank('<p>&nbsp;</p>')).toBe(true)
  })

  it('mantém o horário ao atualizar no mesmo dia', () => {
    const now = new Date('2027-01-02T15:00:00Z')
    const before = '2027-01-01T18:00:00.000Z'
    expect(publishDate('2027-01-01', before, now)).toBe(before)
    expect(publishDate('2027-01-02', null, now)).toBe(now.toISOString())
    expect(publishDate('2026-05-01', before, now)).toBe(
      '2026-05-01T15:00:00.000Z',
    )
  })
})
