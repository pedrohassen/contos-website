// Sorteio das lâmpadas da página inicial: cor, lugar, ritmo e pausa.
// Branco quente é o normal; o vermelho aparece menos, para surpreender.
// O autor escolhe a frequência: espera máxima (ms) e chance a cada luz.
export const RED_MODES = {
  rara: { gap: 60_000, chance: 0.04 },
  normal: { gap: 30_000, chance: 0.11 },
  frequente: { gap: 15_000, chance: 0.11 },
} as const

export type RedMode = keyof typeof RED_MODES

export const isRedMode = (value: unknown): value is RedMode =>
  typeof value === 'string' && Object.hasOwn(RED_MODES, value)
// Pausa no escuro depois de cada luz.
const PAUSE = [500, 2000] as const
// A vermelha fica mais tempo acesa e só usa os ritmos que mais engasgam.
const RED_STRETCH = 1.3
// Faixa de duração de cada ritmo, em milissegundos: [mínima, máxima].
export const rhythms = {
  flash: [1000, 1600],
  double: [1400, 2200],
  stutter: [1800, 2600],
  long: [2200, 3200],
} as const

export type Light = {
  red: boolean
  x: number // posição horizontal, em % da tela
  row: number
  down: boolean
  rhythm: keyof typeof rhythms
  duration: number // milissegundos acesa
  pause: number // milissegundos no escuro depois de apagar
}

const names = Object.keys(rhythms) as (keyof typeof rhythms)[]

// `redChance` é 0 na primeira e logo depois de uma vermelha, e 1 na página 404.
export function nextLight(
  previousX: number,
  redChance: number,
  random = Math.random,
): Light {
  // Sorteia fora da faixa de 20% em volta da anterior, para não repetir o lugar.
  const start = Math.max(0, previousX - 20)
  const end = Math.min(96, previousX + 20)
  let x = random() * (96 - (end - start))
  if (x >= start) x += end - start

  const red = random() < redChance
  const choices = red ? (['stutter', 'long'] as const) : names
  const rhythm = choices[Math.floor(random() * choices.length)] ?? 'stutter'
  const [shortest, longest] = rhythms[rhythm]

  return {
    red,
    x,
    // Mais chances no alto, onde os cartões não escondem a luz.
    row: [0, 0, 1, 1, 2][Math.floor(random() * 5)] ?? 0,
    down: random() < 0.5,
    rhythm,
    duration:
      (shortest + random() * (longest - shortest)) * (red ? RED_STRETCH : 1),
    pause: PAUSE[0] + random() * (PAUSE[1] - PAUSE[0]),
  }
}

const longestWhite =
  Math.max(...Object.values(rhythms).map(([, longest]) => longest)) + PAUSE[1]

// Nunca duas vermelhas seguidas. Se mais uma branca fosse estourar o tempo
// máximo, a próxima é vermelha; antes disso, vale o sorteio.
export function redChance(sinceRed: number, wasRed: boolean, mode: RedMode) {
  if (wasRed) return 0
  const { gap, chance } = RED_MODES[mode]
  return sinceRed + longestWhite >= gap ? 1 : chance
}
