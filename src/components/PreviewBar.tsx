import { Form, Link, useLocation } from 'react-router'
import { texts } from '../content/texts'

const t = texts.admin.preview

// Onde se edita cada seção. Conto, livro e gibi abertos têm botão próprio.
const editors: Record<string, string> = {
  '/': '/admin/config#nome',
  '/sobre': '/admin/config#bio',
  '/contato': '/admin/config#email',
  '/contos': '/admin/contos',
  '/livros': '/admin/livros',
  '/gibis': '/admin/gibis',
}

// Selo no canto: lembra que há rascunhos na tela sem cobrir a página.
// <details> abre e fecha sem JavaScript.
export function PreviewBar() {
  const { pathname } = useLocation()
  const editor = editors[pathname.replace(/(.)\/$/, '$1')]
  return (
    <div className="fixed right-3 bottom-3 z-40 flex items-end gap-2 text-sm">
      {editor && (
        <Link to={editor} className="button shadow-lg shadow-black">
          {t.editPage}
        </Link>
      )}
      <details className="relative">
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
    </div>
  )
}
