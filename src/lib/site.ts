import { useRouteLoaderData } from 'react-router'
import { author } from '../data/author'
import { effects } from '../data/effects'
import type { SiteSettings } from './content'

// Dados do autor carregados uma vez, na raiz. Sem eles (página de erro),
// valem os marcadores de posição.
export const useSite = (): SiteSettings =>
  useRouteLoaderData<SiteSettings>('root') ?? { author, effects }

export const siteName = (
  matches: readonly ({ loaderData?: unknown } | undefined)[],
) =>
  (matches[0]?.loaderData as SiteSettings | undefined)?.author.name ??
  author.name
