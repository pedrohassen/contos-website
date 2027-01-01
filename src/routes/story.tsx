import { useRef, useState, useSyncExternalStore } from 'react'
import { data, Link } from 'react-router'
import { ReadingProgress } from '../components/ReadingProgress'
import { texts } from '../content/texts'
import { effects } from '../data/effects'
import { stories } from '../data/stories'
import { pageMeta } from '../lib/meta'
import { formatDate, readingMinutes } from '../lib/text'
import type { Route } from './+types/story'

export function loader({ params, request }: Route.LoaderArgs) {
  const index = stories.findIndex((story) => story.slug === params.slug)
  const story = stories[index]
  if (!story) throw data(null, { status: 404 })

  const link = (item = stories[-1]) =>
    item && { slug: item.slug, title: item.title }
  const { origin, pathname } = new URL(request.url)
  return {
    story,
    url: origin + pathname,
    previous: link(stories[index + 1]),
    next: link(stories[index - 1]),
  }
}

export const meta: Route.MetaFunction = ({ loaderData }) =>
  loaderData
    ? pageMeta({
        title: loaderData.story.title,
        description: loaderData.story.summary,
        image: loaderData.story.image,
        url: loaderData.url,
      })
    : []

const shareClass = 'border border-[#8a8a8a] px-4 py-2 hover:border-accent'

function CopyLink({ url }: { url: string }) {
  // Só aparece quando há JavaScript para copiar.
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  const [copied, setCopied] = useState(false)
  if (!ready) return null
  return (
    <button
      type="button"
      className={shareClass}
      onClick={() =>
        navigator.clipboard.writeText(url).then(() => setCopied(true))
      }
    >
      <span aria-live="polite">
        {copied ? texts.story.copied : texts.story.copy}
      </span>
    </button>
  )
}

export default function Story({ loaderData }: Route.ComponentProps) {
  const { story, url, previous, next } = loaderData
  const t = texts.story
  const encoded = encodeURIComponent(url)
  const text = useRef<HTMLDivElement>(null)
  return (
    <article className="wrap pt-8 pb-24">
      {effects.readingBar && <ReadingProgress key={url} target={text} />}
      <Link
        to="/contos"
        aria-label={t.back}
        className="text-4xl hover:text-accent"
      >
        &larr;
      </Link>
      <h1 className="mt-2 text-page-title">{story.title}</h1>
      <hr className="mt-3 border-ink" />
      <img
        src={story.image}
        alt={story.imageAlt}
        width={720}
        height={404}
        className="mx-auto mt-8 aspect-video w-full max-w-story-image object-cover"
      />
      <p className="mt-4 text-center text-sm text-muted">
        <time dateTime={story.publishedAt}>
          {formatDate(story.publishedAt)}
        </time>
      </p>
      <div
        ref={text}
        className="story-text mt-8"
        dangerouslySetInnerHTML={{ __html: story.html }}
      />
      <p className="mt-10 text-center text-sm text-muted">
        {t.readingTime(readingMinutes(story.html))}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm">
        <span>{t.share}</span>
        <a
          className={shareClass}
          href={`https://wa.me/?text=${encodeURIComponent(`${story.title} ${url}`)}`}
        >
          {t.whatsapp}
        </a>
        <a
          className={shareClass}
          href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`}
        >
          {t.facebook}
        </a>
        <CopyLink key={url} url={url} />
      </div>
      <nav
        aria-label={t.neighbors}
        className="mt-12 flex justify-between gap-6 border-t border-surface pt-6"
      >
        {previous ? (
          <Link to={`/contos/${previous.slug}`} className="hover:text-accent">
            <span className="block text-sm text-muted">
              &larr; {t.previous}
            </span>
            {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to={`/contos/${next.slug}`}
            className="text-right hover:text-accent"
          >
            <span className="block text-sm text-muted">{t.next} &rarr;</span>
            {next.title}
          </Link>
        )}
      </nav>
    </article>
  )
}
