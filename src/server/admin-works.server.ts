// Gravação de livros e gibis. Só chamar depois de requireAdmin.
import type { WorkType } from '../data/works'
import { htmlToText, textToHtml, workError, type WorkInput } from '../lib/forms'
import { isImageKey } from '../lib/image'
import { slugify, uniqueSlug } from '../lib/slug'
import { check, db, imageUrl } from './db.server'

type Row = {
  id: number
  tipo: WorkType
  slug: string
  titulo: string
  sinopse_html: string
  capa_chave: string | null
  capa_alt: string | null
  botao_texto: string | null
  botao_url: string | null
  ordem: number
  situacao: 'rascunho' | 'publicado' | 'lixeira'
}

const COLUMNS =
  'id, tipo, slug, titulo, sinopse_html, capa_chave, capa_alt, botao_texto, botao_url, ordem, situacao'

const item = (row: Row) => ({
  id: row.id,
  slug: row.slug,
  status: row.situacao,
  title: row.titulo,
  cover: row.capa_chave ? imageUrl(row.capa_chave, 'mini') : '',
})

export async function listAdminWorks(type: WorkType, trash: boolean) {
  const rows = check(
    await db()
      .from('obras')
      .select(COLUMNS)
      .eq('tipo', type)
      .in('situacao', trash ? ['lixeira'] : ['rascunho', 'publicado'])
      .order('ordem')
      .order('id', { ascending: false }),
  ) as unknown as Row[]
  return rows.map(item)
}

async function find(type: WorkType, id: number) {
  return check(
    await db()
      .from('obras')
      .select(COLUMNS)
      .eq('tipo', type)
      .eq('id', id)
      .maybeSingle(),
  ) as unknown as Row | null
}

export async function isTrashed(type: WorkType, id: number) {
  return (await find(type, id))?.situacao === 'lixeira'
}

export async function getAdminWork(type: WorkType, id: number) {
  const row = await find(type, id)
  if (!row || row.situacao === 'lixeira') return null
  return {
    id: row.id,
    status: row.situacao,
    title: row.titulo,
    synopsis: htmlToText(row.sinopse_html),
    image: row.capa_chave ?? '',
    imageAlt: row.capa_alt ?? '',
    order: row.ordem,
    buttonText: row.botao_texto ?? '',
    buttonUrl: row.botao_url ?? '',
  }
}

async function freeSlug(type: WorkType, title: string, id?: number) {
  const base = slugify(title) || 'sem-titulo'
  const rows = check(
    await db()
      .from('obras')
      .select('id, slug')
      .eq('tipo', type)
      .like('slug', `${base}%`),
  ) as unknown as { id: number; slug: string }[]
  return uniqueSlug(
    base,
    rows.filter((row) => row.id !== id).map((row) => row.slug),
  )
}

export async function saveWork(
  type: WorkType,
  id: number | undefined,
  input: WorkInput,
  publishing: boolean,
) {
  const error = workError(input, publishing)
  if (error) return { error }
  const current = id === undefined ? null : await find(type, id)
  if (id !== undefined && (!current || current.situacao === 'lixeira')) {
    return { error: 'missing' as const }
  }

  const slug = await freeSlug(type, input.title, id)
  const values = {
    tipo: type,
    slug,
    titulo: input.title,
    sinopse_html: textToHtml(input.synopsis),
    capa_chave: isImageKey(input.image) ? input.image : null,
    capa_alt: input.imageAlt || null,
    botao_texto: input.buttonText || null,
    botao_url: input.buttonUrl || null,
    ordem: input.order,
    situacao: publishing ? 'publicado' : 'rascunho',
    atualizado_em: new Date().toISOString(),
  }
  const table = db().from('obras')
  const saved = check(
    await (
      id === undefined
        ? table.insert(values)
        : table.update(values).eq('id', id)
    )
      .select('id')
      .single(),
  ) as unknown as { id: number }

  // Endereço publicado que mudou passa a redirecionar para o novo.
  if (current?.situacao === 'publicado' && current.slug !== slug) {
    const from = `/${type}s/${current.slug}`
    const to = `/${type}s/${slug}`
    const redirects = () => db().from('redirecionamentos')
    check(await redirects().delete().eq('caminho_antigo', to))
    check(
      await redirects().update({ caminho_novo: to }).eq('caminho_novo', from),
    )
    check(await redirects().upsert({ caminho_antigo: from, caminho_novo: to }))
  }
  return { id: saved.id }
}

export async function setWorkStatus(
  type: WorkType,
  id: number,
  from: 'lixeira' | 'ativo',
) {
  const request = db()
    .from('obras')
    .update({
      situacao: from === 'ativo' ? 'lixeira' : 'rascunho',
      atualizado_em: new Date().toISOString(),
    })
    .eq('tipo', type)
    .eq('id', id)
  check(
    await (from === 'lixeira' ? request.eq('situacao', 'lixeira') : request),
  )
}
