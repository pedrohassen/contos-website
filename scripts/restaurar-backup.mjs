// Restaura o ZIP baixado pelo botão "Baixar backup". Ver docs/restaurar-backup.md.
// Sem --confirmar, só mostra o que faria.
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import { strFromU8, unzipSync } from 'fflate'

const args = process.argv.slice(2)
const confirmed = args.includes('--confirmar')
const file = args.find((arg) => !arg.startsWith('--'))
const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY

function stop(message) {
  console.error(message)
  process.exit(1)
}

if (!file) stop('Informe o arquivo ZIP do backup.')
if (!url || !key) stop('Faltam SUPABASE_URL e SUPABASE_SECRET_KEY.')

const files = unzipSync(readFileSync(file))
if (!files['dados.json']) stop('Este ZIP não é um backup do site.')
const data = JSON.parse(strFromU8(files['dados.json']))

// Cada item é reconhecido pelo endereço ou pela chave, não pelo número.
const tables = {
  contos: 'slug',
  obras: 'tipo,slug',
  configuracoes: 'chave',
  redirecionamentos: 'caminho_antigo',
}

const IMAGE = /^imagens\/([0-9a-f-]{36}\/(?:grande|mini)\.(webp|jpg))$/
const images = Object.keys(files).flatMap((name) => {
  const match = IMAGE.exec(name)
  return match ? [{ name, path: match[1], type: match[2] }] : []
})

console.log(`Destino: ${url}`)
for (const table of Object.keys(tables)) {
  console.log(`${table}: ${data[table]?.length ?? 0}`)
}
console.log(`arquivos de imagem: ${images.length}`)

if (!confirmed) {
  console.log(
    '\nNada foi alterado. Itens com o mesmo endereço serão substituídos pelos do' +
      '\nbackup; os demais ficam como estão. Para restaurar, repita com --confirmar.',
  )
  process.exit(0)
}

const db = createClient(url, key, { auth: { persistSession: false } })
const check = ({ error }, what) => {
  if (error) stop(`Falhou em ${what}: ${error.message}`)
}

// Imagens primeiro, para nenhum item apontar para um arquivo que não chegou.
for (const image of images) {
  const result = await db.storage
    .from('imagens')
    .upload(image.path, files[image.name], {
      contentType: image.type === 'jpg' ? 'image/jpeg' : 'image/webp',
      upsert: true,
    })
  check(result, image.name)
}

for (const [table, conflict] of Object.entries(tables)) {
  const rows = (data[table] ?? []).map(({ id: _id, ...row }) => row)
  if (!rows.length) continue
  check(await db.from(table).upsert(rows, { onConflict: conflict }), table)
}

console.log('\nBackup restaurado.')
