import { Form, Link } from 'react-router'
import { texts } from '../content/texts'

const t = texts.admin.preview

export function PreviewBar() {
  return (
    <aside className="sticky top-0 z-40 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 bg-accent-strong p-3 text-sm font-bold">
      <p>{t.notice}</p>
      <Form method="post" action="/admin/previa">
        <input type="hidden" name="intent" value="off" />
        <button type="submit" className="cursor-pointer underline">
          {t.exit}
        </button>
      </Form>
      <Link to="/admin" className="underline">
        {t.panel}
      </Link>
    </aside>
  )
}
