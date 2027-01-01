import { Form } from 'react-router'
import { texts } from '../content/texts'

const t = texts.admin.login

// Formulários comuns: funcionam mesmo sem JavaScript.
export function LoginForm({ error }: { error?: keyof typeof t.errors }) {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-sm content-center gap-6 px-6 py-10">
      <h1 className="text-center text-4xl">{texts.admin.title}</h1>
      {error && (
        <p role="alert" className="border border-accent p-3 text-center">
          {t.errors[error]}
        </p>
      )}
      <Form method="post" action="/admin/entrar/google" reloadDocument>
        <button type="submit" className="button w-full">
          {t.google}
        </button>
      </Form>
      <p className="text-center text-sm text-muted">{t.or}</p>
      <Form method="post" action="/admin/entrar" className="grid gap-4">
        <label className="grid gap-1">
          {t.email}
          <input
            name="email"
            type="email"
            autoComplete="username"
            required
            className="field"
          />
        </label>
        <label className="grid gap-1">
          {t.password}
          <input
            name="senha"
            type="password"
            autoComplete="current-password"
            required
            className="field"
          />
        </label>
        <button type="submit" className="field cursor-pointer font-bold">
          {t.submit}
        </button>
      </Form>
      <a href="/" className="text-center underline underline-offset-4">
        {texts.admin.home}
      </a>
    </main>
  )
}
