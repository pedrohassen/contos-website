import { Link } from 'react-router'
import { ListPage } from '../components/ListPage'
import { pageMeta } from '../lib/meta'
import { siteName } from '../lib/site'
import { sectionFor } from '../lib/works'
import { listWorks } from '../server/content.server'
import { previewing } from '../server/preview.server'
import type { Route } from './+types/works'

export async function loader({ request }: Route.LoaderArgs) {
  const section = sectionFor(request.url)
  const query = new URL(request.url).searchParams.get('q') ?? ''
  const { preview } = await previewing(request)
  const results = await listWorks(section.type, query, preview)
  return { section, query, results, url: request.url }
}

export const meta: Route.MetaFunction = ({ loaderData, matches }) =>
  pageMeta({
    siteName: siteName(matches),
    title: loaderData.section.title,
    description: loaderData.section.description,
    url: loaderData.url,
  })

export default function Works({ loaderData }: Route.ComponentProps) {
  const { section, query, results } = loaderData
  return (
    <ListPage
      key={section.type}
      title={section.title}
      query={query}
      empty={results.length === 0}
    >
      <ul className="grid grid-cols-2 gap-card-gap md:grid-cols-3">
        {results.map((work) => (
          <li key={work.slug} className="rise">
            <Link
              to={`${section.path}/${work.slug}`}
              className="work-card relative block"
            >
              {work.badge && (
                <span className="absolute top-2 left-2 z-10 bg-accent-strong px-2 py-1 text-xs font-bold">
                  {work.badge}
                </span>
              )}
              <span className="block overflow-hidden">
                <img
                  src={work.cover}
                  alt={work.coverAlt}
                  width={400}
                  height={600}
                  className="aspect-2/3 w-full object-contain"
                />
              </span>
              <span className="mt-2 block text-center font-title text-xl uppercase">
                {work.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </ListPage>
  )
}
