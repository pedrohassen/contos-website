import { author } from '../data/author'
import { effects } from '../data/effects'
import { stories, type Story } from '../data/stories'
import { works, type Work, type WorkType } from '../data/works'
import { searchPattern, toSettings, toStory, toWork } from '../lib/content'
import type { StoryRow, WorkRow } from '../lib/content'
import { matches } from '../lib/text'
import { check, db, imageUrl } from './db.server'

// Regra dos marcadores de posição: aparecem só enquanto não houver nenhum
// item publicado daquele tipo no banco.

const CARD = 'slug, titulo, imagem_chave, imagem_foco_x, imagem_foco_y'
const STORY = `${CARD}, resumo, imagem_alt, conteudo_html, destaque, publicado_em`
const WORK =
  'tipo, slug, titulo, sinopse_html, capa_chave, capa_alt, botao_texto, botao_url'

const publishedStories = (columns: string) =>
  db()
    .from('contos')
    .select(columns)
    .eq('situacao', 'publicado')
    .order('publicado_em', { ascending: false })
    .order('id', { ascending: false })

const publishedWorks = (type: WorkType) =>
  db()
    .from('obras')
    .select(WORK)
    .eq('situacao', 'publicado')
    .eq('tipo', type)
    .order('ordem')
    .order('id', { ascending: false })

async function hasStories() {
  return check(await publishedStories('slug').limit(1))!.length > 0
}

async function hasWorks(type: WorkType) {
  return check(await publishedWorks(type).limit(1))!.length > 0
}

const storyFrom = (row: StoryRow, size: 'grande' | 'mini') =>
  toStory(row, row.imagem_chave && imageUrl(row.imagem_chave, size))

const workFrom = (row: WorkRow, size: 'grande' | 'mini') =>
  toWork(row, row.capa_chave && imageUrl(row.capa_chave, size))

const card = ({ slug, title, image, imageFocus }: Story) => ({
  slug,
  title,
  image,
  imageFocus,
})

export async function getSite() {
  const rows = check(await db().from('configuracoes').select('chave, valor'))!
  const saved = Object.fromEntries(rows.map((row) => [row.chave, row.valor]))
  const photo = saved.foto ? imageUrl(saved.foto, 'grande') : undefined
  return toSettings(saved, photo, { author, effects })
}

export async function getFeatured() {
  const rows = check(
    await db()
      .from('contos')
      .select(STORY)
      .eq('situacao', 'publicado')
      .order('destaque', { ascending: false })
      .order('publicado_em', { ascending: false })
      .limit(5),
  ) as unknown as StoryRow[]
  if (rows.length) return rows.map((row) => card(storyFrom(row, 'mini')))
  return [...stories]
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 5)
    .map(card)
}

export async function listStories(query: string) {
  let request = publishedStories(STORY)
  const pattern = searchPattern(query)
  if (pattern) request = request.ilike('texto_busca', pattern)
  const rows = check(await request) as unknown as StoryRow[]
  if (rows.length || (pattern && (await hasStories()))) {
    return rows.map((row) => card(storyFrom(row, 'mini')))
  }
  return stories
    .filter((story) => matches(query, story.title, story.summary))
    .map(card)
}

export async function getStory(slug: string) {
  // A lista na ordem de publicação dá o conto anterior e o próximo.
  let list = check(await publishedStories('slug, titulo')) as unknown as {
    slug: string
    titulo: string
  }[]
  const placeholders = list.length === 0
  if (placeholders) {
    list = stories.map((item) => ({ slug: item.slug, titulo: item.title }))
  }
  const index = list.findIndex((item) => item.slug === slug)
  if (index < 0) return null

  let story = stories.find((item) => item.slug === slug)
  if (!placeholders) {
    const row = check(
      await publishedStories(STORY).eq('slug', slug).maybeSingle(),
    ) as unknown as StoryRow | null
    story = row ? storyFrom(row, 'grande') : undefined
  }
  if (!story) return null

  const link = (at: number) => {
    const item = list[at]
    return item && { slug: item.slug, title: item.titulo }
  }
  return { story, previous: link(index + 1), next: link(index - 1) }
}

export async function listWorks(type: WorkType, query: string) {
  let request = publishedWorks(type)
  const pattern = searchPattern(query)
  if (pattern) request = request.ilike('texto_busca', pattern)
  const rows = check(await request) as unknown as WorkRow[]
  if (rows.length || (pattern && (await hasWorks(type)))) {
    return rows.map((row) => workFrom(row, 'mini'))
  }
  return works.filter(
    (work) => work.type === type && matches(query, work.title),
  )
}

export async function getWork(
  type: WorkType,
  slug: string,
): Promise<Work | undefined> {
  const row = check(
    await publishedWorks(type).eq('slug', slug).maybeSingle(),
  ) as unknown as WorkRow | null
  if (row) return workFrom(row, 'grande')
  if (await hasWorks(type)) return undefined
  return works.find((work) => work.type === type && work.slug === slug)
}

export async function findRedirect(path: string) {
  const row = check(
    await db()
      .from('redirecionamentos')
      .select('caminho_novo')
      .eq('caminho_antigo', path)
      .maybeSingle(),
  )
  // Só endereços do próprio site.
  const target: string | undefined = row?.caminho_novo
  return target && /^\/(?!\/)/.test(target) ? target : null
}

// Sitemap e RSS: só o que está publicado de verdade, sem marcadores.
export async function listPublished() {
  const storyRows = check(
    await publishedStories('slug, titulo, resumo, publicado_em'),
  ) as unknown as Pick<
    StoryRow,
    'slug' | 'titulo' | 'resumo' | 'publicado_em'
  >[]
  const workRows = check(
    await db().from('obras').select('tipo, slug').eq('situacao', 'publicado'),
  ) as unknown as Pick<WorkRow, 'tipo' | 'slug'>[]
  return { stories: storyRows, works: workRows }
}

// Tela inicial do painel. Só chamar depois de requireAdmin.
export async function getSummary() {
  const drafts = check(
    await db()
      .from('contos')
      .select('id, titulo')
      .eq('situacao', 'rascunho')
      .order('atualizado_em', { ascending: false })
      .limit(10),
  ) as unknown as { id: number; titulo: string }[]
  const messages = await db()
    .from('mensagens')
    .select('id', { count: 'exact', head: true })
    .eq('lida', false)
  check(messages)
  return { drafts, unread: messages.count ?? 0 }
}
