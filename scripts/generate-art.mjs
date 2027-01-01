// Gera as imagens de posição usadas enquanto o autor não envia as dele.
import { writeFileSync } from 'node:fs'

const out = new URL('../public/art/', import.meta.url)

const placeholder = (width, height, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<rect width="${width}" height="${height}" fill="#1f2a2e"/>
<rect x="12" y="12" width="${width - 24}" height="${height - 24}" fill="none" stroke="#6b7c83" stroke-dasharray="8 8"/>
<text x="50%" y="50%" fill="#cfd8dc" font-family="Arial, sans-serif" font-size="28" text-anchor="middle" dominant-baseline="middle">${label}</text>
</svg>
`

const images = {
  conto: [640, 360, 'Imagem do conto'],
  capa: [400, 600, 'Capa'],
  retrato: [400, 500, 'Foto do autor'],
}

for (const [name, [width, height, label]] of Object.entries(images)) {
  writeFileSync(new URL(`${name}.svg`, out), placeholder(width, height, label))
}
