import { Form, Link } from 'react-router'
import { texts } from '../content/texts'

const t = texts.admin.preview

// Selo no canto: lembra que há rascunhos na tela sem cobrir a página.
// <details> abre e fecha sem JavaScript.
export function PreviewBar() {
  return (
    <details className="fixed right-3 bottom-3 z-40 text-sm">
      <summary className="ml-auto w-fit list-none bg-accent-strong px-4 py-3 font-bold shadow-lg shadow-black">
        {t.badge}
      </summary>
      <aside className="absolute right-0 bottom-full mb-2 grid w-64 gap-3 border border-accent bg-band p-4 shadow-lg shadow-black">
        <p className="font-bold">{t.notice}</p>
        <Form method="post" action="/admin/previa">
          <input type="hidden" name="intent" value="off" />
          <button type="submit" className="py-1 underline">
            {t.exit}
          </button>
        </Form>
        <Link to="/admin" className="py-1 underline">
          {t.panel}
        </Link>
      </aside>
    </details>
  )
}
