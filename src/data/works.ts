export type WorkType = 'livro' | 'gibi'

export type Work = {
  type: WorkType
  slug: string
  title: string
  html: string
  cover: string
  coverAlt: string
  buttonText: string
  buttonUrl: string
  // Só na visão do autor.
  badge?: string
  editId?: number
}

// Apenas marcadores de posição: livros e gibis são cadastrados pelo autor, no painel.
const placeholder = (type: WorkType, number: number): Work => {
  const title = `Título do ${type} ${number}`
  return {
    type,
    slug: `${type}-${number}`,
    title,
    html: `<p>Aqui entra a sinopse do ${type}, escrita pelo autor.</p>`,
    cover: '/art/capa.svg',
    coverAlt: `Espaço reservado para a capa de ${title}`,
    buttonText: 'Baixe grátis aqui',
    buttonUrl: 'https://example.com/',
  }
}

export const works: Work[] = [
  placeholder('livro', 1),
  placeholder('livro', 2),
  placeholder('livro', 3),
  placeholder('gibi', 1),
]
