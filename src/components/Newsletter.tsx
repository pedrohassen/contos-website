import { texts } from '../content/texts'

export function Newsletter() {
  const t = texts.newsletter
  return (
    <section aria-labelledby="newsletter" className="bg-band py-10">
      <div className="wrap text-center">
        <h2 id="newsletter" className="text-2xl">
          {t.title}
        </h2>
        <form className="mx-auto mt-5 flex max-w-xl flex-col gap-3 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">
            {t.label}
          </label>
          <input
            id="newsletter-email"
            type="email"
            placeholder={t.placeholder}
            className="field"
          />
          <button type="submit" disabled className="button shrink-0">
            {t.button}
          </button>
        </form>
        <p className="mt-3 text-sm text-muted">{texts.notYet}</p>
      </div>
    </section>
  )
}
