import { texts } from '../content/texts'
import { rssXml } from '../lib/feeds'
import { getSite, listPublished } from '../server/content.server'
import type { Route } from './+types/rss'

export async function loader({ request }: Route.LoaderArgs) {
  const [{ author }, { stories }] = await Promise.all([
    getSite(),
    listPublished(),
  ])
  const items = stories.slice(0, 50).map((story) => ({
    path: `/contos/${story.slug}`,
    title: story.titulo,
    summary: story.resumo ?? '',
    date: story.publicado_em ?? '',
  }))
  const channel = {
    title: author.name,
    description: texts.pages.stories.description,
  }
  return new Response(rssXml(new URL(request.url).origin, channel, items), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
