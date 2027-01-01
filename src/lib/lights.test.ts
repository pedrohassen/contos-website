import { describe, expect, it } from 'vitest'
import { MAX_RED_GAP, nextLight, RED_CHANCE, redChance } from './lights'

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

  it('não passa de 15 segundos sem uma vermelha', () => {
    let now = 0
    let lastRed = 0
    let wasRed = true
    for (let i = 0; i < 5000; i++) {
      const light = nextLight(50, redChance(now - lastRed, wasRed))
      if (light.red) {
        expect(wasRed && i > 0).toBe(false)
        expect(now - lastRed).toBeLessThanOrEqual(MAX_RED_GAP)
        lastRed = now
      }
      wasRed = light.red
      now += light.duration + light.pause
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
