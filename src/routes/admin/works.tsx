import { data, Link, useFetcher, useSubmit } from 'react-router'
import { texts } from '../../content/texts'
import { confirmPurge } from '../../lib/confirm'
import { adminSection } from '../../lib/admin-section'
import { listAdminWorks } from '../../server/admin-works.server'
import { requireAdmin } from '../../server/auth.server'
import type { Route } from './+types/works'

export async function loader({ request }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  const section = adminSection(request.url)
  const trash = new URL(request.url).searchParams.has('lixeira')
  const works = await listAdminWorks(section.type, trash)
  return data({ section, trash, works }, { headers })
}

const t = texts.admin.stories
const action = 'cursor-pointer border border-[#8a8a8a] px-4 py-2'

export default function AdminWorks({ loaderData }: Route.ComponentProps) {
  const { section, trash, works } = loaderData
  const base = `/admin${section.path}`
  const fetcher = useFetcher()
  const submit = useSubmit()

  const run = (intent: 'trash' | 'restore' | 'purge', id: number) =>
    fetcher.submit(
      { intent, id, type: section.type },
      { method: 'post', action: '/admin/api/obras' },
    )

  return (
    <>
      <h1 className="text-4xl">{trash ? t.trash : section.title}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Link to={`${base}/novo`} className="button">
          {section.create}
        </Link>
        <Link to={trash ? base : `${base}?lixeira`} className="underline">
          {trash ? texts.admin.works.back : t.seeTrash}
        </Link>
      </div>
      {works.length === 0 && (
        <p className="mt-8 text-soft">{trash ? t.emptyTrash : section.empty}</p>
      )}
      <ul className="mt-8 grid gap-3">
        {works.map((work) => (
          <li
            key={work.id}
            className="flex flex-wrap items-center gap-4 bg-surface p-4"
          >
            {work.cover && (
              <img src={work.cover} alt="" className="h-20 w-14 object-cover" />
            )}
            <div className="mr-auto">
              <p className="font-title text-2xl">{work.title}</p>
              <p className="text-sm text-muted">{t.status[work.status]}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              {trash ? (
                <>
                  <button
                    type="button"
                    className={action}
                    onClick={() => run('restore', work.id)}
                  >
                    {t.restore}
                  </button>
                  <button
                    type="button"
                    className={action}
                    onClick={() => {
                      if (confirmPurge(work.title)) run('purge', work.id)
                    }}
                  >
                    {t.purge}
                  </button>
                </>
              ) : (
                <>
                  <Link to={`${base}/${work.id}`} className={action}>
                    {t.edit}
                  </Link>
                  <button
                    type="button"
                    className={action}
                    onClick={() =>
                      submit(
                        { intent: 'on', next: `${section.path}/${work.slug}` },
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
                      if (window.confirm(t.confirmTrash(work.title))) {
                        run('trash', work.id)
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
