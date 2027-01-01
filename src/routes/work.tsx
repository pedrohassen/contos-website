import { data, Link, redirect } from 'react-router'
import { texts } from '../content/texts'
import { pageMeta } from '../lib/meta'
import { siteName } from '../lib/site'
import { sectionFor } from '../lib/works'
import { findRedirect, getWork } from '../server/content.server'
import { previewing } from '../server/preview.server'
import type { Route } from './+types/work'

export async function loader({ params, request }: Route.LoaderArgs) {
  const section = sectionFor(request.url)
  const { preview } = await previewing(request)
  const work = await getWork(section.type, params.slug, preview)
  if (!work) {
    const target = await findRedirect(new URL(request.url).pathname)
    if (target) throw redirect(target, 301)
    throw data(null, { status: 404 })
  }
  return { section, work, url: request.url }
}

export const meta: Route.MetaFunction = ({ loaderData, matches }) =>
  loaderData
    ? pageMeta({
        siteName: siteName(matches),
        title: loaderData.work.title,
        description: loaderData.section.description,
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
      {work.editId && (
        <Link
          to={`/admin${section.path}/${work.editId}`}
          className="button ml-4"
        >
          {texts.admin.works[section.type].edit}
        </Link>
      )}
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
          <div
            className="story-text mx-0"
            dangerouslySetInnerHTML={{ __html: work.html }}
          />
          {work.buttonUrl && (
            <a href={work.buttonUrl} className="button mt-4 inline-block">
              {work.buttonText}
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
