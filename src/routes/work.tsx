import { data, Link } from 'react-router'
import { works } from '../data/works'
import { pageMeta } from '../lib/meta'
import { sectionFor } from '../lib/works'
import type { Route } from './+types/work'

export function loader({ params, request }: Route.LoaderArgs) {
  const section = sectionFor(request.url)
  const work = works.find(
    (item) => item.type === section.type && item.slug === params.slug,
  )
  if (!work) throw data(null, { status: 404 })
  return { section, work, url: request.url }
}

export const meta: Route.MetaFunction = ({ loaderData }) =>
  loaderData
    ? pageMeta({
        title: loaderData.work.title,
        description:
          loaderData.work.synopsis[0] ?? loaderData.section.description,
        image: loaderData.work.cover,
        url: loaderData.url,
      })
    : []

export default function WorkPage({ loaderData }: Route.ComponentProps) {
  const { section, work } = loaderData
  return (
    <article className="wrap pt-8 pb-24">
      <Link
        to={section.path}
        aria-label={section.back}
        className="text-4xl hover:text-accent"
      >
        &larr;
      </Link>
      <h1 className="mt-2 text-page-title">{work.title}</h1>
      <hr className="mt-3 border-ink" />
      <div className="mt-8 grid gap-8 md:grid-cols-[320px_1fr]">
        <img
          src={work.cover}
          alt={work.coverAlt}
          width={400}
          height={600}
          className="mx-auto w-full max-w-80"
        />
        <div>
          <div className="story-text mx-0">
            {work.synopsis.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <a href={work.buttonUrl} className="button mt-4 inline-block">
            {work.buttonText}
          </a>
        </div>
      </div>
    </article>
  )
}
