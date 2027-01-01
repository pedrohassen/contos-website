// Fontes de título disponíveis. Todas livres e hospedadas no próprio site.
// A primeira é a padrão. As famílias estão em styles/fonts.css.
export const FONTS = [
  'barlow',
  'barlow-fina',
  'oswald',
  'bebas',
  'fjalla',
] as const

export type FontName = (typeof FONTS)[number]

export const isFont = (value: unknown): value is FontName =>
  FONTS.includes(value as FontName)
