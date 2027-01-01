import { describe, expect, it } from 'vitest'
import { stories } from '../data/stories'
import { works } from '../data/works'
import { formatDate, matches, readingMinutes } from './text'

describe('busca', () => {
  it('ignora acentos e maiúsculas', () => {
    expect(matches('VIGILIA', 'Vigília')).toBe(true)
    expect(matches('poco', 'A Casa do Poço')).toBe(true)
    expect(matches('dragão', 'Linha Morta')).toBe(false)
  })
})

describe('leitura', () => {
  it('conta ao menos um minuto', () => {
    expect(readingMinutes('<p>oi</p>')).toBe(1)
    expect(readingMinutes(`<p>${'palavra '.repeat(401)}</p>`)).toBe(3)
  })
})

describe('data', () => {
  it('usa o fuso de São Paulo', () => {
    expect(formatDate('2026-01-01T01:00:00Z')).toBe('31 de dezembro de 2025')
  })
})

describe('conteúdo de exemplo', () => {
  it('não repete endereços', () => {
    for (const list of [stories, works]) {
      expect(new Set(list.map((item) => item.slug)).size).toBe(list.length)
    }
  })

  it('usa apenas as marcações permitidas', () => {
    for (const { html } of stories) {
      expect(
        html.replace(/<\/?(p|br|strong|em|h2|h3|blockquote|hr)>/g, ''),
      ).not.toMatch(/</)
    }
  })

  it('ordena os contos do mais novo para o mais antigo', () => {
    const dates = stories.map((story) => Date.parse(story.publishedAt))
    expect(dates).toEqual([...dates].sort((a, b) => b - a))
  })
})
