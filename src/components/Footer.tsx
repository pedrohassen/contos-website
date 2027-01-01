import { Link } from 'react-router'
import { texts } from '../content/texts'
import { useSite } from '../lib/site'

const year = new Date().getFullYear()

export function Footer() {
  const { author } = useSite()
  return (
    <footer className="bg-surface py-6 text-sm text-muted">
      <div className="wrap flex flex-col gap-3 sm:flex-row sm:justify-between">
        <p>{texts.footer.rights(year, author.name)}</p>
        <p className="flex gap-5">
          <Link to="/privacidade" className="py-1 hover:text-ink">
            {texts.footer.privacy}
          </Link>
          <Link to="/admin" className="py-1 hover:text-ink">
            {texts.footer.admin}
          </Link>
        </p>
      </div>
    </footer>
  )
}
