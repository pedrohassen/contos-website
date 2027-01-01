import { data, Link, useFetcher, useSubmit } from 'react-router'
import { texts } from '../../content/texts'
import { confirmPurge } from '../../lib/confirm'
import { formatDate } from '../../lib/text'
import { listAdminStories } from '../../server/admin-stories.server'
import { requireAdmin } from '../../server/auth.server'
import type { Route } from './+types/stories'

export async function loader({ request }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  const trash = new URL(request.url).searchParams.has('lixeira')
  return data({ trash, stories: await listAdminStories(trash) }, { headers })
}

const t = texts.admin.stories
const action = 'cursor-pointer border border-[#8a8a8a] px-4 py-2'

export default function AdminStories({ loaderData }: Route.ComponentProps) {
  const { trash, stories } = loaderData
  const fetcher = useFetcher()
  const submit = useSubmit()

  const run = (intent: 'trash' | 'restore' | 'purge', id: number) =>
    fetcher.submit(
      { intent, id },
      {
        method: 'post',
        action: '/admin/api/contos',
        encType: 'application/json',
      },
    )

  return (
    <>
      <h1 className="text-4xl">{trash ? t.trash : t.title}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Link to="/admin/contos/novo" className="button">
          {texts.admin.dashboard.newStory}
        </Link>
        <Link
          to={trash ? '/admin/contos' : '/admin/contos?lixeira'}
          className="underline"
        >
          {trash ? t.back : t.seeTrash}
        </Link>
      </div>
      {stories.length === 0 && (
        <p className="mt-8 text-soft">{trash ? t.emptyTrash : t.empty}</p>
      )}
      <ul className="mt-8 grid gap-3">
        {stories.map((story) => (
          <li
            key={story.id}
            className="flex flex-wrap items-center gap-4 bg-surface p-4"
          >
            {story.image && (
              <img
                src={story.image}
                alt=""
                className="aspect-video w-24 object-cover"
              />
            )}
            <div className="mr-auto">
              <p className="font-title text-2xl">{story.title || t.untitled}</p>
              <p className="text-sm text-muted">
                {story.pending ? t.status.pending : t.status[story.status]}
                {' · '}
                {formatDate(`${story.date}T12:00:00-03:00`)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              {trash ? (
                <>
                  <button
                    type="button"
                    className={action}
                    onClick={() => run('restore', story.id)}
                  >
                    {t.restore}
                  </button>
                  <button
                    type="button"
                    className={action}
                    onClick={() => {
                      if (confirmPurge(story.title)) run('purge', story.id)
                    }}
                  >
                    {t.purge}
                  </button>
                </>
              ) : (
                <>
                  <Link to={`/admin/contos/${story.id}`} className={action}>
                    {t.edit}
                  </Link>
                  <button
                    type="button"
                    className={action}
                    onClick={() =>
                      submit(
                        { intent: 'on', next: `/contos/${story.slug}` },
                        { method: 'post', action: '/admin/previa' },
                      )
                    }
                  >
                    {t.view}
                  </button>
                  <button
                    type="button"
                    className={action}
                    onClick={() => {
                      if (window.confirm(t.confirmTrash(story.title))) {
                        run('trash', story.id)
                      }
                    }}
                  >
                    {t.remove}
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
