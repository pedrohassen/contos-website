import { sitemapXml } from '../lib/feeds'
import { listPublished } from '../server/content.server'
import type { Route } from './+types/sitemap'

const FIXED = [
  '/',
  '/contos',
  '/livros',
  '/gibis',
  '/sobre',
  '/contato',
  '/privacidade',
]

export async function loader({ request }: Route.LoaderArgs) {
  const { stories, works } = await listPublished()
  const paths = [
    ...FIXED,
    ...stories.map((story) => `/contos/${story.slug}`),
    ...works.map((work) => `/${work.tipo}s/${work.slug}`),
  ]
  return new Response(sitemapXml(new URL(request.url).origin, paths), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
