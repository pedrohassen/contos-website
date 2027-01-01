import { SIZES } from './image'

// Roda no navegador: reduz a foto antes de enviar, sem ampliar as pequenas.
export async function resizeImage(file: Blob) {
  const bitmap = await createImageBitmap(file)
  const render = async (width: number, type: string) => {
    const scale = Math.min(1, width / bitmap.width)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext('2d')!
    // O JPEG não tem transparência.
    if (type === 'image/jpeg') {
      context.fillStyle = '#000'
      context.fillRect(0, 0, canvas.width, canvas.height)
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('canvas'))),
        type,
        0.84,
      ),
    )
  }

  // Quando o navegador não sabe gerar WebP, ele devolve outro formato.
  const probe = await render(SIZES.mini, 'image/webp')
  const type = probe.type === 'image/webp' ? 'image/webp' : 'image/jpeg'
  return {
    grande: await render(SIZES.grande, type),
    mini: await render(SIZES.mini, type),
  }
}
