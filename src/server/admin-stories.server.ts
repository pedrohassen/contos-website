// Gravação dos contos. Só chamar depois de requireAdmin.
import { slugify, uniqueSlug } from '../lib/slug'
import { dayOf, isBlank, publishDate, readDraft } from '../lib/story-draft'
import type { Draft } from '../lib/story-draft'
import { readingMinutes } from '../lib/text'
import { check, db, imageUrl } from './db.server'
import { cleanHtml } from './sanitize.server'

type Row = {
  id: number
  slug: string
  titulo: string
  resumo: string | null
  conteudo_html: string
  destaque: boolean
  situacao: 'rascunho' | 'publicado' | 'lixeira'
  publicado_em: string | null
  rascunho_json: string | null
  imagem_chave: string | null
  imagem_alt: string | null
  imagem_foco_x: number
  imagem_foco_y: number
  imagem_inteira: boolean
}

const COLUMNS =
  'id, slug, titulo, resumo, conteudo_html, destaque, situacao, publicado_em, rascunho_json, imagem_chave, imagem_alt, imagem_foco_x, imagem_foco_y, imagem_inteira'

async function find(id: number) {
  return check(
    await db().from('contos').select(COLUMNS).eq('id', id).maybeSingle(),
  ) as unknown as Row | null
}

// O que o editor mostra: a versão em edição ou, sem ela, a publicada.
const editing = (row: Row): Draft =>
  readDraft(row.rascunho_json) ?? {
    title: row.titulo,
    summary: row.resumo ?? '',
    featured: row.destaque,
    date: dayOf(row.publicado_em ? new Date(row.publicado_em) : new Date()),
    html: row.conteudo_html,
    image: row.imagem_chave ?? '',
    imageAlt: row.imagem_alt ?? '',
    focusX: row.imagem_foco_x,
    focusY: row.imagem_foco_y,
    imageWhole: row.imagem_inteira,
  }

const state = (row: Row) => ({
  id: row.id,
  slug: row.slug,
  status: row.situacao,
  pending: row.situacao === 'publicado' && row.rascunho_json !== null,
})

export type StoryState = ReturnType<typeof state>

export async function listAdminStories(trash: boolean) {
  const rows = check(
    await db()
      .from('contos')
      .select(COLUMNS)
      .in('situacao', trash ? ['lixeira'] : ['rascunho', 'publicado'])
      .order('atualizado_em', { ascending: false }),
  ) as unknown as Row[]
  return rows.map((row) => {
    const draft = editing(row)
    const image = draft.image ? imageUrl(draft.image, 'mini') : ''
    return { ...state(row), title: draft.title, date: draft.date, image }
  })
}

export async function getAdminStory(id: number) {
  const row = await find(id)
  if (!row || row.situacao === 'lixeira') return null
  return { ...state(row), draft: editing(row) }
}

async function freeSlug(title: string, id?: number) {
  const base = slugify(title) || 'sem-titulo'
  const rows = check(
    await db().from('contos').select('id, slug').like('slug', `${base}%`),
  ) as unknown as { id: number; slug: string }[]
  return uniqueSlug(
    base,
    rows.filter((row) => row.id !== id).map((row) => row.slug),
  )
}

const now = () => new Date().toISOString()

export async function saveDraft(id: number | undefined, draft: Draft) {
  const clean = { ...draft, html: cleanHtml(draft.html) }
  const pending = { rascunho_json: JSON.stringify(clean), atualizado_em: now() }

  if (id === undefined) {
    const row = check(
      await db()
        .from('contos')
        .insert({
          ...pending,
          titulo: clean.title,
          slug: await freeSlug(clean.title),
        })
        .select(COLUMNS)
        .single(),
    ) as unknown as Row
    return state(row)
  }

  const row = await find(id)
  if (!row || row.situacao === 'lixeira') return null
  // O endereço só acompanha o título enquanto o conto nunca foi publicado.
  const unpublished = row.situacao === 'rascunho' && !row.publicado_em
  const saved = check(
    await db()
      .from('contos')
      .update({
        ...pending,
        ...(unpublished && {
          titulo: clean.title,
          slug: await freeSlug(clean.title, id),
        }),
      })
      .eq('id', id)
      .select(COLUMNS)
      .single(),
  ) as unknown as Row
  return state(saved)
}

export async function publish(id: number | undefined, draft: Draft) {
  const html = cleanHtml(draft.html)
  if (!draft.title.trim()) return { error: 'title' as const }
  if (isBlank(html)) return { error: 'text' as const }
  if (draft.image && !draft.imageAlt.trim()) return { error: 'alt' as const }

  const target = id ?? (await saveDraft(undefined, draft))?.id
  const row = target === undefined ? null : await find(target)
  if (!row || row.situacao === 'lixeira') return { error: 'missing' as const }

  const slug = await freeSlug(draft.title, row.id)
  // Já esteve no ar com outro endereço: o antigo passa a redirecionar.
  if (row.publicado_em && row.slug !== slug) {
    await redirectTo(`/contos/${row.slug}`, `/contos/${slug}`)
  }
  const saved = check(
    await db()
      .from('contos')
      .update({
        slug,
        titulo: draft.title.trim(),
        resumo: draft.summary.trim() || null,
        destaque: draft.featured,
        conteudo_html: html,
        imagem_chave: draft.image || null,
        imagem_alt: draft.imageAlt.trim() || null,
        imagem_foco_x: draft.focusX,
        imagem_foco_y: draft.focusY,
        imagem_inteira: draft.imageWhole,
        minutos_leitura: readingMinutes(html),
        publicado_em: publishDate(draft.date, row.publicado_em),
        situacao: 'publicado',
        rascunho_json: null,
        atualizado_em: now(),
      })
      .eq('id', row.id)
      .select(COLUMNS)
      .single(),
  ) as unknown as Row
  return state(saved)
}

async function redirectTo(from: string, to: string) {
  const table = () => db().from('redirecionamentos')
  check(await table().delete().eq('caminho_antigo', to))
  check(await table().update({ caminho_novo: to }).eq('caminho_novo', from))
  check(await table().upsert({ caminho_antigo: from, caminho_novo: to }))
}

// Descarta as mudanças não publicadas de um conto que está no ar.
export async function discard(id: number) {
  check(
    await db()
      .from('contos')
      .update({ rascunho_json: null })
      .eq('id', id)
      .eq('situacao', 'publicado'),
  )
}

export async function trash(id: number) {
  check(
    await db()
      .from('contos')
      .update({ situacao: 'lixeira', atualizado_em: now() })
      .eq('id', id),
  )
}

// Volta como rascunho: nada reaparece no site sem o autor publicar.
export async function restore(id: number) {
  check(
    await db()
      .from('contos')
      .update({ situacao: 'rascunho', atualizado_em: now() })
      .eq('id', id)
      .eq('situacao', 'lixeira'),
  )
}
