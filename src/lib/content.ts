// Converte as linhas do banco no formato que as páginas usam.
import type { author } from '../data/author'
import type { effects } from '../data/effects'
import { isFont } from './appearance'
import { isRedMode } from './lights'
import type { Story } from '../data/stories'
import type { Work, WorkType } from '../data/works'
import { normalize } from './text'

export type SiteSettings = {
  author: typeof author
  effects: typeof effects
}

export type StoryRow = {
  slug: string
  titulo: string
  resumo: string | null
  conteudo_html: string
  imagem_chave: string | null
  imagem_alt: string | null
  imagem_foco_x: number
  imagem_foco_y: number
  imagem_inteira: boolean
  destaque: boolean
  publicado_em: string | null
}

export type WorkRow = {
  tipo: WorkType
  slug: string
  titulo: string
  sinopse_html: string
  capa_chave: string | null
  capa_alt: string | null
  botao_texto: string | null
  botao_url: string | null
}

export const toStory = (row: StoryRow, image: string | null): Story => ({
  slug: row.slug,
  title: row.titulo,
  summary: row.resumo ?? '',
  image: image ?? '/art/conto.svg',
  imageAlt: row.imagem_alt ?? '',
  imageFocus: `${row.imagem_foco_x * 100}% ${row.imagem_foco_y * 100}%`,
  imageWhole: row.imagem_inteira,
  publishedAt: row.publicado_em ?? '',
  featured: row.destaque,
  html: row.conteudo_html,
})

export const toWork = (row: WorkRow, cover: string | null): Work => ({
  type: row.tipo,
  slug: row.slug,
  title: row.titulo,
  html: row.sinopse_html,
  cover: cover ?? '/art/capa.svg',
  coverAlt: row.capa_alt ?? '',
  buttonText: row.botao_texto ?? '',
  buttonUrl: row.botao_url ?? '',
})

// Termo digitado na busca como padrão do ILIKE, sem curingas do visitante.
export function searchPattern(query: string) {
  const term = normalize(query).slice(0, 100)
  return term ? `%${term.replace(/[\\%_]/g, '\\$&')}%` : ''
}

// Cada dado salvo pelo autor substitui o marcador correspondente.
export function toSettings(
  saved: Record<string, string | undefined>,
  photo: string | undefined,
  fallback: SiteSettings,
): SiteSettings {
  const base = fallback.author
  const bio = saved.bio
    ?.split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
  const flag = (value: string | undefined, original: boolean) =>
    value === undefined ? original : value === 'sim'
  const name = saved.nome || base.name
  return {
    author: {
      name,
      subtitle: saved.subtitulo || base.subtitle,
      iconLetters: saved.letras_icone || base.iconLetters,
      bio: bio?.length ? bio : base.bio,
      photo: photo ?? base.photo,
      photoAlt: photo ? (saved.foto_alt ?? name) : base.photoAlt,
      email: saved.email || base.email,
      facebook: saved.facebook?.startsWith('https://')
        ? saved.facebook
        : base.facebook,
    },
    effects: {
      readingBar: flag(saved.efeito_barra, fallback.effects.readingBar),
      trembleName: flag(saved.efeito_tremer, fallback.effects.trembleName),
      redLight: isRedMode(saved.efeito_vermelha)
        ? saved.efeito_vermelha
        : fallback.effects.redLight,
      font: isFont(saved.fonte) ? saved.fonte : fallback.effects.font,
    },
  }
}
