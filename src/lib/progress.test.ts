import { describe, expect, it } from 'vitest'
import { readingProgress } from './progress'

describe('barra de leitura', () => {
  it('começa vazia no topo e enche quando o fim do texto aparece', () => {
    expect(readingProgress(1800, 800, 0)).toBe(0)
    expect(readingProgress(1300, 800, 500)).toBe(0.5)
    expect(readingProgress(800, 800, 1000)).toBe(1)
    expect(readingProgress(300, 800, 1500)).toBe(1)
  })

  it('não aparece quando o texto cabe na tela', () => {
    expect(readingProgress(700, 800, 0)).toBe(0)
  })
})
