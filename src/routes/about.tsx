import { texts } from '../content/texts'
import { pageMeta } from '../lib/meta'
import { siteName, useSite } from '../lib/site'
import type { Route } from './+types/about'

export const loader = ({ request }: Route.LoaderArgs) => ({ url: request.url })

export const meta: Route.MetaFunction = ({ loaderData, matches }) =>
  pageMeta({
    siteName: siteName(matches),
    title: texts.pages.about.title,
    description: siteName(matches),
    url: loaderData.url,
  })

export default function About() {
  const { author } = useSite()
  return (
    <div className="wrap pt-8 pb-24">
      <h1 className="text-page-title">{author.name}</h1>
      <hr className="mt-3 border-ink" />
      <div className="my-10 grid gap-8 md:grid-cols-[320px_1fr]">
        <img
          src={author.photo}
          alt={author.photoAlt}
          width={400}
          height={500}
          className="mx-auto w-full max-w-80"
        />
        <div className="story-text mx-0">
          {author.bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
      <hr className="border-ink" />
    </div>
  )
}
