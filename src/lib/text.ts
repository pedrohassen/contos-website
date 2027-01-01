// Sem acentos e sem diferença entre maiúsculas e minúsculas.
export const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

export const matches = (query: string, ...fields: string[]) =>
  normalize(fields.join(' ')).includes(normalize(query))

export const readingMinutes = (html: string) => {
  const words = html
    .replace(/<[^>]*>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso))
