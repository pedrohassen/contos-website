// Apagar de vez. Só funciona no que já está na lixeira e não tem volta.
// Só chamar depois de requireAdmin.
import { imagePath } from '../lib/image'
import { check, db } from './db.server'

const KEY = /[0-9a-f]{8}-[0-9a-f-]{27}\.(webp|jpg)/g
const keysIn = (value: unknown) => JSON.stringify(value).match(KEY) ?? []

// Apaga os arquivos que nenhum outro registro usa.
async function removeImages(keys: string[]) {
  if (!keys.length) return
  const rows = await Promise.all(
    ['contos', 'obras', 'configuracoes'].map(async (table) =>
      check(await db().from(table).select('*')),
    ),
  )
  const used = new Set(keysIn(rows))
  const paths = [...new Set(keys)]
    .filter((key) => !used.has(key))
    .flatMap((key) => [imagePath(key, 'grande'), imagePath(key, 'mini')])
  if (paths.length) check(await db().storage.from('imagens').remove(paths))
}

export async function purge(table: 'contos' | 'obras', id: number) {
  const removed = check(
    await db()
      .from(table)
      .delete()
      .eq('id', id)
      .eq('situacao', 'lixeira')
      .select('*'),
  ) as unknown as { slug: string; tipo?: string }[]
  const row = removed[0]
  if (!row) return false
  const path = `/${row.tipo ? `${row.tipo}s` : 'contos'}/${row.slug}`
  check(await db().from('redirecionamentos').delete().eq('caminho_novo', path))
  await removeImages(keysIn(removed))
  return true
}
