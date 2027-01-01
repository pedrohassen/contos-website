import { Link } from 'react-router'
import { FailingLights } from '../components/FailingLights'
import { StoryCard } from '../components/StoryCard'
import { texts } from '../content/texts'
import { pageMeta } from '../lib/meta'
import { siteName, useSite } from '../lib/site'
import { getFeatured } from '../server/content.server'
import { previewing } from '../server/preview.server'
import type { Route } from './+types/home'

export async function loader({ request }: Route.LoaderArgs) {
  const { preview } = await previewing(request)
  return { featured: await getFeatured(preview), url: request.url }
}

export const meta: Route.MetaFunction = ({ loaderData, matches }) =>
  pageMeta({
    siteName: siteName(matches),
    description: 'Contos de suspense, horror e fantasia.',
    url: loaderData.url,
  })

export default function Home({ loaderData }: Route.ComponentProps) {
  const { author, effects } = useSite()
  return (
    <div className="night flex-1 pt-10 pb-20 md:pt-36 md:pb-36">
      <FailingLights mode={effects.redLight} />
      <div className="wrap">
        <h1
          className={`text-6xl sm:text-8xl md:text-9xl ${effects.trembleName ? 'author-name' : ''}`}
        >
          {author.name}
        </h1>
        <p className="mt-2 font-title text-3xl text-accent">
          {author.subtitle}
        </p>
        <h2 className="sr-only">{texts.featured}</h2>
        <ul className="mt-12 grid gap-card-gap sm:grid-cols-2 md:mt-24 md:grid-cols-3">
          {loaderData.featured.map((story, index) => (
            <li
              key={story.slug}
              className="rise"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <StoryCard story={story} home />
            </li>
          ))}
          <li className="rise" style={{ animationDelay: '400ms' }}>
            <Link
              to="/contos"
              className="grid h-full min-h-28 place-content-center bg-band font-title text-2xl uppercase transition-colors hover:text-accent"
            >
              {texts.moreStories}
            </Link>
          </li>
        </ul>
      </div>
    </div>
  )
}
