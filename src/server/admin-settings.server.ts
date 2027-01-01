// Configurações e backup. Só chamar depois de requireAdmin.
import { isImageKey } from '../lib/image'
import { check, db, imageUrl } from './db.server'

export async function getSettings() {
  const rows = check(
    await db().from('configuracoes').select('chave, valor'),
  ) as unknown as { chave: string; valor: string }[]
  return Object.fromEntries(
    rows.map((row) => [row.chave, row.valor]),
  ) as Record<string, string | undefined>
}

export async function saveSettings(values: Record<string, string>) {
  if (values.foto && !isImageKey(values.foto)) values.foto = ''
  const filled = Object.entries(values).filter(([, value]) => value)
  const empty = Object.keys(values).filter((key) => !values[key])
  check(
    await db()
      .from('configuracoes')
      .upsert(filled.map(([chave, valor]) => ({ chave, valor }))),
  )
  if (empty.length) {
    check(await db().from('configuracoes').delete().in('chave', empty))
  }
}

// Tudo o que o autor criou. Mensagens e inscritos ficam de fora, de propósito.
export async function backupData() {
  const all = async (table: string) =>
    check(await db().from(table).select('*')) as unknown as Record<
      string,
      unknown
    >[]
  const [contos, obras, configuracoes, redirecionamentos] = await Promise.all([
    all('contos'),
    all('obras'),
    all('configuracoes'),
    all('redirecionamentos'),
  ])
  // Inclui as imagens de rascunhos, que ainda estão só em rascunho_json.
  const keys = new Set(
    JSON.stringify([contos, obras, configuracoes]).match(
      /[0-9a-f]{8}-[0-9a-f-]{27}\.(webp|jpg)/g,
    ),
  )
  const images = [...keys].flatMap((key) =>
    (['grande', 'mini'] as const).map((size) => ({
      file: `imagens/${key.split('.')[0]}/${size}.${key.split('.')[1]}`,
      url: imageUrl(key, size),
    })),
  )
  return {
    tables: { contos, obras, configuracoes, redirecionamentos },
    images,
  }
}

export async function markBackup() {
  check(
    await db()
      .from('configuracoes')
      .upsert({ chave: 'ultimo_backup', valor: new Date().toISOString() }),
  )
}
