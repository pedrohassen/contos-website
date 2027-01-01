export const MAX_UPLOAD = 10 * 1024 * 1024
export const SIZES = { grande: 1440, mini: 640 } as const

export type ImageType = 'jpg' | 'png' | 'webp'

// Olha o começo do arquivo, não a extensão. SVG e o resto são recusados.
export function sniffImage(bytes: Uint8Array): ImageType | null {
  const at = (offset: number, ...values: number[]) =>
    values.every((value, index) => bytes[offset + index] === value)
  if (at(0, 0xff, 0xd8, 0xff)) return 'jpg'
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'png'
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) {
    return 'webp'
  }
  return null
}

// Chave guardada no banco: identificador aleatório mais o formato.
export const isImageKey = (key: string) =>
  /^[0-9a-f-]{36}\.(webp|jpg)$/.test(key)

export function imagePath(key: string, size: keyof typeof SIZES) {
  const [id, extension = 'webp'] = key.split('.')
  return `${id}/${size}.${extension}`
}
