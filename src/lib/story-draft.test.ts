import { describe, expect, it } from 'vitest'
import { cleanHtml } from '../server/sanitize.server'
import { imagePath, sniffImage } from './image'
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

describe('imagem', () => {
  const bytes = (text: string) => new TextEncoder().encode(text)

  it('reconhece o formato pelo conteúdo e recusa SVG', () => {
    expect(sniffImage(bytes('RIFF0000WEBP'))).toBe('webp')
    expect(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpg')
    expect(sniffImage(bytes('<svg xmlns="x">'))).toBeNull()
  })

  it('não aceita chave com caminho', () => {
    const id = '123e4567-e89b-12d3-a456-426614174000'
    expect(parseDraft({ image: `${id}.webp` })?.image).toBe(`${id}.webp`)
    expect(parseDraft({ image: '../outra.webp' })?.image).toBe('')
    expect(imagePath(`${id}.jpg`, 'mini')).toBe(`${id}/mini.jpg`)
  })
})
