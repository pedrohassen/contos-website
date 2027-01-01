import { data, Form, Link } from 'react-router'
import { texts } from '../../content/texts'
import { requireAdmin } from '../../server/auth.server'
import { getSummary } from '../../server/content.server'
import type { Route } from './+types/home'

export async function loader({ request }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  return data(await getSummary(), { headers })
}

const t = texts.admin.dashboard

export default function AdminHome({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1 className="sr-only">{texts.admin.title}</h1>
      <Link
        to="/admin/contos/novo"
        className="button block text-center text-xl"
      >
        {t.newStory}
      </Link>
      <Form method="post" action="/admin/previa" className="mt-3">
        <input type="hidden" name="intent" value="on" />
        <button type="submit" className="field cursor-pointer">
          {texts.admin.preview.see}
        </button>
      </Form>
      <div className="mt-10 grid gap-card-gap sm:grid-cols-2">
        <section className="bg-surface p-6">
          <h2 className="text-2xl">{t.drafts}</h2>
          {loaderData.drafts.length === 0 ? (
            <p className="mt-3 text-soft">{t.noDrafts}</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {loaderData.drafts.map((draft) => (
                <li key={draft.id}>
                  <Link to={`/admin/contos/${draft.id}`} className="underline">
                    {draft.titulo || texts.admin.stories.untitled}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="bg-surface p-6">
          <h2 className="text-2xl">{t.messages}</h2>
          <p className="mt-3 text-soft">{t.unread(loaderData.unread)}</p>
          <Link to="/admin/mensagens" className="mt-2 inline-block underline">
            {t.seeMessages}
          </Link>
        </section>
      </div>
    </>
  )
}
