import { normalize } from './text'

export const slugify = (title: string) =>
  normalize(title)
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '')

// Primeiro endereço livre: nome, nome-2, nome-3...
export function uniqueSlug(base: string, taken: string[]) {
  const used = new Set(taken)
  let slug = base
  for (let number = 2; used.has(slug); number++) slug = `${base}-${number}`
  return slug
}
