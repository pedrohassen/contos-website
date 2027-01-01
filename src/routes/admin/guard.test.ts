import { describe, expect, it } from 'vitest'

// Toda rota do painel precisa checar quem está pedindo. As de login ficam de
// fora, porque servem justamente para entrar e sair.
const OPEN = ['login', 'google', 'callback', 'logout']

const sources = import.meta.glob<string>(['./*.{ts,tsx}', '!./*.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

describe('rotas do painel', () => {
  it('todo loader e action protegidos chamam requireAdmin', () => {
    const unprotected = Object.entries(sources).flatMap(([file, code]) => {
      if (OPEN.some((name) => file.startsWith(`./${name}.`))) return []
      return code
        .split(/^export /m)
        .filter((block) =>
          /^(async )?(function|const) (loader|action)/.test(block),
        )
        .filter((block) => !block.includes('await requireAdmin(request)'))
        .map(() => file)
    })
    expect(Object.keys(sources).length).toBeGreaterThan(0)
    expect(unprotected).toEqual([])
  })
})
