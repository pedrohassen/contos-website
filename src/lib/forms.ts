// Regras dos formulários do painel, usadas no servidor.
import { isFont } from './appearance'
import { isRedMode } from './lights'
const field = (form: FormData, name: string, max: number) =>
  String(form.get(name) ?? '')
    .trim()
    .slice(0, max)

export const isHttps = (url: string) => {
  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}

const choice = (
  form: FormData,
  name: string,
  valid: (value: string) => boolean,
) => {
  const value = field(form, name, 20)
  return valid(value) ? value : ''
}

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// A sinopse é escrita como texto comum: linha em branco separa parágrafos.
export const textToHtml = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map(
      (paragraph) => `<p>${escape(paragraph).replace(/\r?\n/g, '<br />')}</p>`,
    )
    .join('')

export const htmlToText = (html: string) =>
  html
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<\/p>/g, '\n\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim()

export const parseWork = (form: FormData) => ({
  title: field(form, 'title', 150),
  synopsis: field(form, 'synopsis', 5000),
  image: field(form, 'image', 60),
  imageAlt: field(form, 'imageAlt', 200),
  order: Math.min(
    9999,
    Math.max(0, Math.trunc(Number(form.get('order'))) || 0),
  ),
  buttonText: field(form, 'buttonText', 40),
  buttonUrl: field(form, 'buttonUrl', 500),
})

export type WorkInput = ReturnType<typeof parseWork>

export function workError(work: WorkInput, publishing: boolean) {
  if (!work.title) return 'title' as const
  if (work.buttonUrl && !isHttps(work.buttonUrl)) return 'url' as const
  if (publishing && work.image && !work.imageAlt) return 'alt' as const
  return null
}

// Chaves da tabela de configurações. Campo vazio volta ao marcador de posição.
export function parseSettings(form: FormData) {
  const values = {
    nome: field(form, 'nome', 60),
    subtitulo: field(form, 'subtitulo', 60),
    bio: field(form, 'bio', 5000),
    foto: field(form, 'image', 60),
    foto_alt: field(form, 'imageAlt', 200),
    email: field(form, 'email', 200),
    facebook: field(form, 'facebook', 300),
    letras_icone: field(form, 'letras_icone', 2),
    efeito_barra: form.get('efeito_barra') ? 'sim' : 'nao',
    efeito_tremer: form.get('efeito_tremer') ? 'sim' : 'nao',
    // Valor desconhecido fica vazio, e o site usa o padrão.
    efeito_vermelha: choice(form, 'efeito_vermelha', isRedMode),
    fonte: choice(form, 'fonte', isFont),
  }
  const error =
    values.email && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(values.email)
      ? ('email' as const)
      : values.facebook && !isHttps(values.facebook)
        ? ('url' as const)
        : values.foto && !values.foto_alt
          ? ('alt' as const)
          : null
  return { values, error }
}
