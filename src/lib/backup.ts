import { strToU8, zipSync, type Zippable } from 'fflate'

type Backup = {
  tables: Record<string, unknown>
  images: { file: string; url: string }[]
}

// O ZIP é montado no navegador: o servidor da hospedagem limita o tamanho
// das respostas.
export async function buildBackup() {
  const response = await fetch('/admin/api/backup')
  if (!response.ok) throw new Error(String(response.status))
  const { tables, images } = (await response.json()) as Backup

  const files: Zippable = {
    'dados.json': strToU8(JSON.stringify(tables, null, 2)),
  }
  for (const image of images) {
    const file = await fetch(image.url)
    // Imagem que sumiu do armazenamento não impede o resto do backup.
    if (file.status === 404 || file.status === 400) continue
    if (!file.ok) throw new Error(String(file.status))
    // Sem compressão: as imagens já são compactas.
    files[image.file] = [new Uint8Array(await file.arrayBuffer()), { level: 0 }]
  }
  return new Blob([zipSync(files) as Uint8Array<ArrayBuffer>], {
    type: 'application/zip',
  })
}
