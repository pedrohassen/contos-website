import { Link } from 'react-router'
import { texts } from '../content/texts'
import { Turnstile } from './Turnstile'
import { useProtectedForm } from './useProtectedForm'

const t = texts.newsletter

export function Newsletter() {
  const { fetcher, form, result, started, round, setToken, start, disabled } =
    useProtectedForm()
  return (
    <section aria-labelledby="newsletter" className="bg-band py-10">
      <div className="wrap text-center">
        <h2 id="newsletter" className="text-2xl">
          {t.title}
        </h2>
        <fetcher.Form
          ref={form}
          method="post"
          action="/newsletter"
          onFocus={start}
          className="mx-auto mt-5 grid max-w-xl gap-3"
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              {t.label}
            </label>
            <input
              id="newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={200}
              required
              placeholder={t.placeholder}
              className="field"
            />
            <button
              type="submit"
              disabled={disabled}
              className="button shrink-0"
            >
              {t.button}
            </button>
          </div>
          {started && <Turnstile key={round} onToken={setToken} />}
        </fetcher.Form>
        <p role="status" className="mt-2 text-soft">
          {result && (result === 'sent' ? t.sent : texts.formErrors[result])}
        </p>
        <p className="mt-2 text-sm text-muted">
          {t.consent}{' '}
          <Link to="/privacidade" className="underline">
            {texts.footer.privacy}
          </Link>
          .
        </p>
        <noscript>
          <p className="mt-2 text-sm text-muted">{texts.needsScript}</p>
        </noscript>
      </div>
    </section>
  )
}
