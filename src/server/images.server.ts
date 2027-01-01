// Envio de imagens. Só chamar depois de requireAdmin.
import { randomUUID } from 'node:crypto'
import { imagePath, SIZES, sniffImage } from '../lib/image'
import { check, db } from './db.server'

const LIMIT = 2 * 1024 * 1024 // já chegam reduzidas pelo navegador

export async function saveImage(files: Record<keyof typeof SIZES, Blob>) {
  const parts = await Promise.all(
    (['grande', 'mini'] as const).map(async (size) => {
      const bytes = new Uint8Array(await files[size].arrayBuffer())
      return { size, bytes, type: sniffImage(bytes) }
    }),
  )
  const type = parts[0]!.type
  const valid = parts.every(
    (part) => part.type === type && part.bytes.length <= LIMIT,
  )
  if (!valid || (type !== 'webp' && type !== 'jpg')) return null

  const key = `${randomUUID()}.${type}`
  for (const part of parts) {
    check(
      await db()
        .storage.from('imagens')
        .upload(imagePath(key, part.size), part.bytes, {
          contentType: type === 'jpg' ? 'image/jpeg' : 'image/webp',
          cacheControl: '31536000', // o nome nunca se repete
        }),
    )
  }
  return key
}
