import { describe, expect, it } from 'vitest'
import { faviconHref, initials } from './favicon'

describe('ícone da aba', () => {
  it('usa a inicial do primeiro e do último nome', () => {
    expect(initials('L.A. Hasse')).toBe('LH')
    expect(initials('nome do autor')).toBe('NA')
    expect(initials('Autor')).toBe('A')
  })

  it('respeita a escolha do autor', () => {
    expect(initials('L.A. Hasse', 'xy')).toBe('XY')
    expect(initials('L.A. Hasse', '  ')).toBe('LH')
  })

  it('pinta a segunda letra de vermelho', () => {
    const svg = decodeURIComponent(faviconHref('L.A. Hasse'))
    expect(svg).toContain(
      '>L<tspan dx="3" fill="#ff4242" stroke="#ff4242">H</tspan>',
    )
  })
})
