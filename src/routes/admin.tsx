import { Link } from 'react-router'
import { texts } from '../content/texts'

export const meta = () => [
  { title: texts.admin.title },
  { name: 'robots', content: 'noindex' },
]

export default function Admin() {
  return (
    <main className="grid min-h-screen place-content-center px-6 text-center">
      <h1 className="text-4xl">{texts.admin.title}</h1>
      <p className="mt-4 text-soft">{texts.admin.body}</p>
      <Link to="/" className="mt-8 underline underline-offset-4">
        {texts.admin.home}
      </Link>
    </main>
  )
}
