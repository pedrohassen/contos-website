import { describe, expect, it } from 'vitest'
import { nextLight, RED_CHANCE } from './lights'

describe('luzes da página inicial', () => {
  it('não repete o lugar, fica na tela e não pisca rápido demais', () => {
    let previous = 50
    for (let i = 0; i < 1000; i++) {
      const light = nextLight(previous, RED_CHANCE)
      expect(Math.abs(light.x - previous)).toBeGreaterThanOrEqual(20)
      expect(light.x).toBeGreaterThanOrEqual(0)
      expect(light.x).toBeLessThanOrEqual(96)
      expect(light.pause).toBeGreaterThanOrEqual(500)
      expect(light.duration).toBeGreaterThanOrEqual(1000)
      expect(light.duration).toBeLessThanOrEqual(light.red ? 4160 : 3200)
      previous = light.x
    }
  })

  it('respeita a chance de acender em vermelho', () => {
    expect(nextLight(50, 0, () => 0).red).toBe(false)
    expect(nextLight(50, 1, () => 0.99).red).toBe(true)
    const total = 5000
    let red = 0
    for (let i = 0; i < total; i++) if (nextLight(50, RED_CHANCE).red) red++
    expect(red / total).toBeGreaterThan(0.05)
    expect(red / total).toBeLessThan(0.18)
  })
})
