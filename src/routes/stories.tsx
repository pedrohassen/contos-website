import { ListPage } from '../components/ListPage'
import { StoryCard } from '../components/StoryCard'
import { texts } from '../content/texts'
import { pageMeta } from '../lib/meta'
import { siteName } from '../lib/site'
import { listStories } from '../server/content.server'
import { previewing } from '../server/preview.server'
import type { Route } from './+types/stories'

export async function loader({ request }: Route.LoaderArgs) {
  const query = new URL(request.url).searchParams.get('q') ?? ''
  const { preview } = await previewing(request)
  const results = await listStories(query, preview)
  return { query, results, url: request.url }
}

export const meta: Route.MetaFunction = ({ loaderData, matches }) =>
  pageMeta({
    ...texts.pages.stories,
    url: loaderData.url,
    siteName: siteName(matches),
  })

export default function Stories({ loaderData }: Route.ComponentProps) {
  const { query, results } = loaderData
  return (
    <ListPage
      title={texts.pages.stories.title}
      query={query}
      empty={results.length === 0}
    >
      <ul className="grid gap-card-gap sm:grid-cols-2 md:grid-cols-3">
        {results.map((story) => (
          <li key={story.slug} className="rise">
            <StoryCard story={story} />
          </li>
        ))}
      </ul>
    </ListPage>
  )
}
