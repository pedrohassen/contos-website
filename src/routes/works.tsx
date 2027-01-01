import { Link } from 'react-router'
import { ListPage } from '../components/ListPage'
import { works } from '../data/works'
import { pageMeta } from '../lib/meta'
import { matches } from '../lib/text'
import { sectionFor } from '../lib/works'
import type { Route } from './+types/works'

export function loader({ request }: Route.LoaderArgs) {
  const section = sectionFor(request.url)
  const query = new URL(request.url).searchParams.get('q') ?? ''
  const results = works.filter(
    (work) => work.type === section.type && matches(query, work.title),
  )
  return { section, query, results, url: request.url }
}

export const meta: Route.MetaFunction = ({ loaderData }) =>
  pageMeta({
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
              className="work-card block"
            >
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
