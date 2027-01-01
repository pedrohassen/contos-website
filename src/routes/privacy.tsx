import { texts } from '../content/texts'
import { pageMeta } from '../lib/meta'
import { siteName } from '../lib/site'
import type { Route } from './+types/privacy'

export const loader = ({ request }: Route.LoaderArgs) => ({ url: request.url })

export const meta: Route.MetaFunction = ({ loaderData, matches }) =>
  pageMeta({
    ...texts.pages.privacy,
    url: loaderData.url,
    siteName: siteName(matches),
  })

export default function Privacy() {
  return (
    <div className="wrap pt-8 pb-24">
      <h1 className="text-page-title">{texts.pages.privacy.title}</h1>
      <hr className="mt-3 border-ink" />
      <div className="story-text mx-0 mt-8">
        {texts.privacy.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  )
}
