import type { ReactNode } from 'react'
import { Form, useSubmit } from 'react-router'
import { texts } from '../content/texts'

type Props = {
  title: string
  query: string
  empty: boolean
  children: ReactNode
}

export function ListPage({ title, query, empty, children }: Props) {
  const submit = useSubmit()
  return (
    <div className="grain flex-1 pt-8 pb-24">
      <div className="wrap">
        <h1 className="text-page-title">{title}</h1>
        <hr className="mt-3 border-ink" />
        {/* Sem JavaScript, o formulário busca ao apertar Enter. */}
        <Form
          method="get"
          role="search"
          className="mt-6 flex border border-ink bg-band"
          onChange={(event) =>
            submit(event.currentTarget, {
              replace: true,
              preventScrollReset: true,
            })
          }
        >
          <label htmlFor="q" className="sr-only">
            {texts.search.placeholder}
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder={texts.search.placeholder}
            className="w-full bg-transparent px-4 py-3"
          />
          <button
            type="submit"
            aria-label={texts.search.button}
            className="px-4"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="10"
                cy="10"
                r="7"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path d="m15 15 6 6" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </Form>
        <p role="status" className="mt-8 text-soft">
          {empty ? texts.search.empty : ''}
        </p>
        {children}
      </div>
    </div>
  )
}
