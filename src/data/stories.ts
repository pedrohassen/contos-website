export type Story = {
  slug: string
  title: string
  summary: string
  image: string
  imageAlt: string
  imageFocus?: string
  imageWhole?: boolean
  // Só na visão do autor.
  badge?: string
  editId?: number
  publishedAt: string
  featured: boolean
  html: string
}

// Apenas marcadores de posição: os contos são publicados pelo autor, no painel.
const html = [
  '<p>Este é um texto de exemplo. Ele ocupa o lugar do conto e mostra como ficará a leitura.</p>',
  '<p>— Aqui entra um diálogo — disse o texto de exemplo.</p>',
  '<p>Os parágrafos podem ter <em>itálico</em> e <strong>negrito</strong>, como no original do autor.</p>',
  '<hr>',
  '<p>Depois de um separador de cena, o texto continua. Quando o painel estiver pronto, o autor escreve ou cola o conto e publica quando quiser.</p>',
]
  .join('')
  .repeat(4) // Longo o bastante para testar a rolagem.

// Do mais novo para o mais antigo.
export const stories: Story[] = [1, 2, 3, 4, 5, 6].map((number) => ({
  slug: `conto-${number}`,
  title: `Título do conto ${number}`,
  summary: 'Resumo curto do conto.',
  image: '/art/conto.svg',
  imageAlt: 'Espaço reservado para a imagem do conto',
  publishedAt: `2026-0${7 - number}-15T12:00:00-03:00`,
  featured: number <= 5,
  html,
}))
