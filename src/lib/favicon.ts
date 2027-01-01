// Ícone da aba: iniciais do nome do escritor, a primeira preta e a segunda vermelha.
// `chosen` é a escolha do autor no painel; vazio usa as iniciais do nome.
export function initials(name: string, chosen = '') {
  const words = name.split(/\s+/).filter(Boolean)
  const first = words[0]
  const last = words.length > 1 ? words[words.length - 1] : undefined
  const fromName = (first?.[0] ?? '') + (last?.[0] ?? '')
  return (chosen.trim() || fromName).slice(0, 2).toUpperCase()
}

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;')

export function faviconHref(name: string, chosen = '') {
  const [first = '', second = ''] = initials(name, chosen)
  // Letras altas e finas: a largura é espremida e a altura ocupa o ícone.
  const width = second ? ' textLength="29" lengthAdjust="spacingAndGlyphs"' : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><text x="16" y="31" font-family="Arial Narrow, Arial, sans-serif" font-size="41" font-weight="700" text-anchor="middle" fill="#000" stroke="#000" stroke-width="1.4"${width}>${escape(first)}<tspan dx="3" fill="#ff4242" stroke="#ff4242">${escape(second)}</tspan></text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
