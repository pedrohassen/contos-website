import type { FontName } from '../lib/appearance'
import type { RedMode } from '../lib/lights'

// Aparência que o autor ajusta no painel. Estes são os valores de partida;
// o que ele salva fica na tabela `configuracoes`.
export const effects: {
  readingBar: boolean
  trembleName: boolean
  redLight: RedMode
  font: FontName
} = {
  readingBar: true,
  trembleName: true,
  redLight: 'frequente',
  font: 'barlow',
}
