import type { ReactNode } from 'react'
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  data,
} from 'react-router'
import type { Route } from './+types/root'
import { FailingLights } from './components/FailingLights'
import { texts } from './content/texts'
import { faviconHref } from './lib/favicon'
import { useSite } from './lib/site'
import { getSite } from './server/content.server'
import { previewing } from './server/preview.server'
import { turnstileSiteKey } from './server/turnstile.server'
import styles from './styles/index.css?url'

export const links: Route.LinksFunction = () => [
  { rel: 'stylesheet', href: styles },
  { rel: 'alternate', type: 'application/rss+xml', href: '/rss.xml' },
]

export async function loader({ request }: Route.LoaderArgs) {
  const { preview, headers } = await previewing(request)
  return data(
    { ...(await getSite()), preview, turnstileKey: turnstileSiteKey() },
    { headers },
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const { author, effects } = useSite()
  return (
    <html lang="pt-BR" data-fonte={effects.font}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        <link
          rel="icon"
          type="image/svg+xml"
          href={faviconHref(author.name, author.iconLetters)}
        />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return <Outlet />
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404
  const content = notFound ? texts.notFound : texts.error
  return (
    <main className="night grid min-h-screen place-content-center px-6 text-center">
      <title>{content.title}</title>
      {notFound && <FailingLights onlyRed />}
      {notFound && <p className="font-title text-8xl text-accent">404</p>}
      <h1 className="text-4xl">{content.title}</h1>
      <p className="mt-4 text-soft">{content.body}</p>
      <Link to="/" className="mt-8 underline underline-offset-4">
        {texts.notFound.home}
      </Link>
    </main>
  )
}
