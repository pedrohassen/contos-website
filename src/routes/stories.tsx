import { ListPage } from '../components/ListPage'
import { StoryCard } from '../components/StoryCard'
import { texts } from '../content/texts'
import { stories } from '../data/stories'
import { pageMeta } from '../lib/meta'
import { matches } from '../lib/text'
import type { Route } from './+types/stories'

export function loader({ request }: Route.LoaderArgs) {
  const query = new URL(request.url).searchParams.get('q') ?? ''
  const results = stories
    .filter((story) => matches(query, story.title, story.summary))
    .map(({ slug, title, image }) => ({ slug, title, image }))
  return { query, results, url: request.url }
}

export const meta: Route.MetaFunction = ({ loaderData }) =>
  pageMeta({ ...texts.pages.stories, url: loaderData.url })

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
