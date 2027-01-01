import { data } from 'react-router'
import { Turnstile } from '../components/Turnstile'
import { useProtectedForm } from '../components/useProtectedForm'
import { texts } from '../content/texts'
import { pageMeta } from '../lib/meta'
import { siteName, useSite } from '../lib/site'
import { receiveContact } from '../server/public-forms.server'
import type { Route } from './+types/contact'

export const loader = ({ request }: Route.LoaderArgs) => ({ url: request.url })

export async function action({ request }: Route.ActionArgs) {
  return data({ result: await receiveContact(request) })
}

export const meta: Route.MetaFunction = ({ loaderData, matches }) =>
  pageMeta({
    ...texts.pages.contact,
    url: loaderData.url,
    siteName: siteName(matches),
  })

const t = texts.contact

const fields = [
  {
    name: 'nome',
    label: t.name,
    type: 'text',
    autoComplete: 'name',
    max: 100,
    required: true,
  },
  {
    name: 'email',
    label: t.email,
    type: 'email',
    autoComplete: 'email',
    max: 200,
    required: true,
  },
  {
    name: 'telefone',
    label: t.phone,
    type: 'tel',
    autoComplete: 'tel',
    max: 30,
    required: false,
  },
  {
    name: 'assunto',
    label: t.subject,
    type: 'text',
    autoComplete: 'off',
    max: 150,
    required: true,
  },
]

export default function Contact() {
  const { author } = useSite()
  const { fetcher, form, result, started, round, setToken, start, disabled } =
    useProtectedForm()
  return (
    <div className="wrap pt-8 pb-24">
      <h1 className="text-page-title">{texts.pages.contact.title}</h1>
      <hr className="mt-3 border-ink" />
      <p className="mt-8 font-title text-4xl">{author.name}</p>
      <p className="font-title text-2xl text-accent">{author.subtitle}</p>
      <p className="mt-4 flex flex-col gap-2">
        <a href={author.facebook} className="hover:text-accent">
          {t.facebook}
        </a>
        <a href={`mailto:${author.email}`} className="hover:text-accent">
          {author.email}
        </a>
      </p>

      <fetcher.Form
        ref={form}
        method="post"
        onFocus={start}
        className="mx-auto mt-12 grid max-w-xl gap-4"
      >
        <h2 className="text-center text-4xl">{t.formTitle}</h2>
        {fields.map((field) => (
          <label key={field.name} className="grid gap-1">
            {field.label}
            <input
              name={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              maxLength={field.max}
              required={field.required}
              className="field"
            />
          </label>
        ))}
        <label className="grid gap-1">
          {t.message}
          <textarea
            name="mensagem"
            rows={6}
            maxLength={5000}
            required
            className="field"
          />
        </label>
        {started && <Turnstile key={round} onToken={setToken} />}
        <button type="submit" disabled={disabled} className="button">
          {t.send}
        </button>
        <p role="status" className="text-center text-soft">
          {result && (result === 'sent' ? t.sent : texts.formErrors[result])}
        </p>
        <noscript>
          <p className="text-sm text-muted">{texts.needsScript}</p>
        </noscript>
      </fetcher.Form>
    </div>
  )
}
