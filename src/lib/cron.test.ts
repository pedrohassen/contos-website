import { describe, expect, it } from 'vitest'
import { isCron } from './cron'

describe('consulta agendada', () => {
  it('exige o segredo certo', () => {
    const headers = new Headers({ Authorization: 'Bearer abc' })
    expect(isCron(headers, 'abc')).toBe(true)
    expect(isCron(headers, 'outro')).toBe(false)
    expect(isCron(new Headers(), undefined)).toBe(false)
  })
})
