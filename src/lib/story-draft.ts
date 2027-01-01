import { isImageKey } from './image'

// O que o autor edita num conto. Num conto já publicado, isto fica guardado à
// parte e só vai para o público em "Atualizar".
export type Draft = {
  title: string
  summary: string
  featured: boolean
  date: string // aaaa-mm-dd, no fuso de São Paulo
  html: string
  image: string // chave no armazenamento, ou vazio
  imageAlt: string
  focusX: number // ponto central do corte, de 0 a 1
  focusY: number
  imageWhole: boolean // no card, sem cortar
}

const ratio = (value: unknown) =>
  typeof value === 'number' && value >= 0 && value <= 1 ? value : 0.5

const text = (value: unknown, max: number) =>
  typeof value === 'string' ? value.slice(0, max) : ''

export function parseDraft(value: unknown): Draft | null {
  if (typeof value !== 'object' || value === null) return null
  const input = value as Record<string, unknown>
  const date = text(input.date, 10)
  return {
    title: text(input.title, 150),
    summary: text(input.summary, 300),
    featured: input.featured === true,
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : dayOf(new Date()),
    html: text(input.html, 500_000),
    image: isImageKey(text(input.image, 60)) ? text(input.image, 60) : '',
    imageAlt: text(input.imageAlt, 200),
    focusX: ratio(input.focusX),
    focusY: ratio(input.focusY),
    imageWhole: input.imageWhole === true,
  }
}

export const readDraft = (json: string | null) => {
  if (!json) return null
  try {
    return parseDraft(JSON.parse(json))
  } catch {
    return null
  }
}

export const dayOf = (date: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(
    date,
  )

// Mantém o horário já publicado; hoje usa a hora atual; outro dia, meio-dia.
export function publishDate(
  day: string,
  previous: string | null,
  now = new Date(),
) {
  if (previous && dayOf(new Date(previous)) === day) return previous
  if (dayOf(now) === day) return now.toISOString()
  const chosen = new Date(`${day}T12:00:00-03:00`)
  return Number.isNaN(chosen.getTime())
    ? now.toISOString()
    : chosen.toISOString()
}

export const isBlank = (html: string) =>
  !html.replace(/<[^>]*>|&nbsp;/g, '').trim()
