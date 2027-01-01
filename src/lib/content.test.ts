import { describe, expect, it } from 'vitest'
import { author } from '../data/author'
import { effects } from '../data/effects'
import { searchPattern, toSettings } from './content'
import { rssXml } from './feeds'

const fallback = { author, effects }

describe('searchPattern', () => {
  it('ignora acentos e trata curingas como texto', () => {
    expect(searchPattern('  Á ')).toBe('%a%')
    expect(searchPattern('100%_')).toBe('%100\\%\\_%')
    expect(searchPattern('   ')).toBe('')
  })
})

describe('toSettings', () => {
  it('mantém os marcadores enquanto nada foi salvo', () => {
    expect(toSettings({}, undefined, fallback)).toEqual(fallback)
  })

  it('troca só o que o autor salvou e recusa link sem https', () => {
    const site = toSettings(
      { nome: 'A', bio: 'um\n\ndois', efeito_barra: 'nao', facebook: 'x:1' },
      undefined,
      fallback,
    )
    expect(site.author.name).toBe('A')
    expect(site.author.bio).toEqual(['um', 'dois'])
    expect(site.author.email).toBe(author.email)
    expect(site.author.facebook).toBe(author.facebook)
    expect(site.effects.readingBar).toBe(false)
  })
})

describe('rssXml', () => {
  it('escapa o texto', () => {
    const xml = rssXml('https://a.test', { title: '<&>', description: '' }, [])
    expect(xml).toContain('<title>&lt;&amp;&gt;</title>')
  })
})
