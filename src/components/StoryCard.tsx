import { Link } from 'react-router'
import type { Story } from '../data/stories'

type Props = {
  story: Pick<Story, 'slug' | 'title' | 'image' | 'imageFocus'>
  home?: boolean
}

export function StoryCard({ story, home = false }: Props) {
  return (
    <Link
      to={`/contos/${story.slug}`}
      className={`story-card relative block overflow-hidden ${home ? 'home-card' : ''}`}
    >
      {/* O título do link já descreve o cartão. */}
      <img
        src={story.image}
        alt=""
        width={640}
        height={360}
        style={{ objectPosition: story.imageFocus }}
        className="aspect-video w-full object-cover"
      />
      <span
        className={`caption p-3 text-center font-title text-xl uppercase ${home ? '' : 'block bg-surface'}`}
      >
        {story.title}
      </span>
    </Link>
  )
}
