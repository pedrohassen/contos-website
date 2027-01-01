import { Link } from 'react-router'
import { FailingLights } from '../components/FailingLights'
import { StoryCard } from '../components/StoryCard'
import { texts } from '../content/texts'
import { author } from '../data/author'
import { effects } from '../data/effects'
import { stories } from '../data/stories'
import { pageMeta } from '../lib/meta'
import type { Route } from './+types/home'

export function loader({ request }: Route.LoaderArgs) {
  // Destaques primeiro; completa com os mais recentes.
  const featured = [...stories]
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 5)
    .map(({ slug, title, image }) => ({ slug, title, image }))
  return { featured, url: request.url }
}

export const meta: Route.MetaFunction = ({ loaderData }) =>
  pageMeta({
    description: 'Contos de suspense, horror e fantasia.',
    url: loaderData.url,
  })

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <div className="night flex-1 pt-10 pb-20 md:pt-36 md:pb-36">
      <FailingLights />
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
