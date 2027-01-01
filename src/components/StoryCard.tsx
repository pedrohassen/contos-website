import { Link } from 'react-router'
import type { Story } from '../data/stories'

type Props = {
  story: Pick<
    Story,
    'slug' | 'title' | 'image' | 'imageFocus' | 'imageWhole' | 'badge'
  >
  home?: boolean
}

export function StoryCard({ story, home = false }: Props) {
  return (
    <Link
      to={`/contos/${story.slug}`}
      className={`story-card relative block overflow-hidden ${home ? 'home-card' : ''}`}
    >
      {story.badge && (
        <span className="absolute top-2 left-2 z-10 bg-accent-strong px-2 py-1 text-xs font-bold">
          {story.badge}
        </span>
      )}
      {/* O título do link já descreve o cartão. */}
      <img
        src={story.image}
        alt=""
        width={640}
        height={360}
        style={{ objectPosition: story.imageFocus }}
        className={`aspect-video w-full ${story.imageWhole ? 'bg-band object-contain' : 'object-cover'}`}
      />
      <span
        className={`caption p-3 text-center font-title text-xl uppercase ${home ? '' : 'block bg-surface'}`}
      >
        {story.title}
      </span>
    </Link>
  )
}
