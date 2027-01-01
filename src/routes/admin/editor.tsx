import { useEffect, useRef, useState } from 'react'
import { data, Link, redirect, useSubmit } from 'react-router'
import { Editor } from '../../components/Editor'
import { ImageField } from '../../components/ImageField'
import { texts } from '../../content/texts'
import { dayOf, type Draft } from '../../lib/story-draft'
import type { StoryState } from '../../server/admin-stories.server'
import { getAdminStory } from '../../server/admin-stories.server'
import { requireAdmin } from '../../server/auth.server'
import { imageUrl } from '../../server/db.server'
import type { Route } from './+types/editor'

export async function loader({ request, params }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  if (params.id === 'novo') {
    const draft: Draft = {
      title: '',
      summary: '',
      featured: false,
      date: dayOf(new Date()),
      html: '',
      image: '',
      imageAlt: '',
      focusX: 0.5,
      focusY: 0.5,
      imageWhole: false,
    }
    return data({ story: null, draft, image: '' }, { headers })
  }
  const found = await getAdminStory(Number(params.id) || 0)
  if (!found) throw redirect('/admin/contos', { headers })
  const { draft, ...story } = found
  const image = draft.image ? imageUrl(draft.image, 'grande') : ''
  return data({ story: story as StoryState | null, draft, image }, { headers })
}

const t = texts.admin.editor

// A chave recria o editor ao trocar de conto.
export default function EditorPage({
  loaderData,
  params,
}: Route.ComponentProps) {
  return <StoryForm key={params.id} {...loaderData} />
}

type Backup = { draft: Draft; at: string }

const backupKey = (id?: number) => `rascunho:${id ?? 'novo'}`

const hour = (date: Date) =>
  date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  })

function StoryForm({
  story: initial,
  draft: saved,
  image,
}: {
  story: StoryState | null
  draft: Draft
  image: string
}) {
  const [picture, setPicture] = useState(image)
  const [draft, setDraft] = useState(saved)
  const [story, setStory] = useState(initial)
  const [message, setMessage] = useState('')
  const [backup, setBackup] = useState<Backup | null>(null)
  const [version, setVersion] = useState(0) // recria o editor ao recuperar
  const [busy, setBusy] = useState(false)
  const submit = useSubmit()

  const latest = useRef(saved)
  const id = useRef(initial?.id)
  const dirty = useRef(false)
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Um envio por vez, para o conto novo não ser criado duas vezes.
  function send(intent: 'save' | 'publish') {
    clearTimeout(timer.current)
    const job = queue.current.then(async () => {
      const sent = latest.current
      try {
        const response = await fetch('/admin/api/contos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ intent, id: id.current, draft: sent }),
        })
        if (response.status === 403) return setMessage(t.expired)
        const result = await response.json()
        if (!response.ok) {
          return setMessage(
            t.errors[result.error as keyof typeof t.errors] ?? t.errors.failed,
          )
        }
        if (id.current === undefined) {
          localStorage.removeItem(backupKey())
          window.history.replaceState(
            window.history.state,
            '',
            `/admin/contos/${result.id}`,
          )
        }
        id.current = result.id
        setStory(result)
        if (latest.current === sent) {
          dirty.current = false
          localStorage.removeItem(backupKey(result.id))
        }
        const time = hour(new Date())
        setMessage(intent === 'publish' ? t.published(time) : t.saved(time))
        return result as StoryState
      } catch {
        setMessage(t.offline)
      }
    })
    queue.current = job
    return job
  }

  function change(patch: Partial<Draft>) {
    latest.current = { ...latest.current, ...patch }
    setDraft(latest.current)
    dirty.current = true
    // Cópia no navegador na hora, para não perder nada sem internet.
    const copy: Backup = {
      draft: latest.current,
      at: new Date().toISOString(),
    }
    localStorage.setItem(backupKey(id.current), JSON.stringify(copy))
    clearTimeout(timer.current)
    timer.current = setTimeout(() => send('save'), 2000)
  }

  useEffect(() => {
    const stored = localStorage.getItem(backupKey(id.current))
    if (stored) {
      const copy = JSON.parse(stored) as Backup
      if (JSON.stringify(copy.draft) !== JSON.stringify(saved)) setBackup(copy)
    }
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault()
    }
    const retry = () => {
      if (dirty.current) send('save')
    }
    window.addEventListener('beforeunload', warn)
    window.addEventListener('online', retry)
    return () => {
      window.removeEventListener('beforeunload', warn)
      window.removeEventListener('online', retry)
      if (dirty.current) send('save')
    }
    // Só na montagem: send e saved não mudam o que está sendo vigiado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function recover(copy: Backup) {
    setBackup(null)
    change(copy.draft)
    setVersion((number) => number + 1)
  }

  function forget() {
    localStorage.removeItem(backupKey(id.current))
    setBackup(null)
  }

  async function act(intent: 'save' | 'publish' | 'preview') {
    setBusy(true)
    const result = await send(intent === 'publish' ? 'publish' : 'save')
    setBusy(false)
    if (intent === 'preview' && result) {
      submit(
        { intent: 'on', next: `/contos/${result.slug}` },
        { method: 'post', action: '/admin/previa' },
      )
    }
  }

  async function discardChanges() {
    if (!window.confirm(t.confirmDiscard)) return
    clearTimeout(timer.current)
    await queue.current
    await fetch('/admin/api/contos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intent: 'discard', id: id.current }),
    })
    dirty.current = false
    localStorage.removeItem(backupKey(id.current))
    window.location.reload()
  }

  const online = story?.status === 'publicado'

  return (
    <div className="grid gap-5">
      <Link to="/admin/contos" className="justify-self-start underline">
        {t.back}
      </Link>
      <h1 className="text-4xl">{story ? t.edit : t.create}</h1>
      {online && <p className="text-soft">{t.onlineNotice}</p>}

      {backup && (
        <div role="alert" className="border border-accent p-4">
          <p>{t.backup(hour(new Date(backup.at)))}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              className="button"
              onClick={() => recover(backup)}
            >
              {t.recover}
            </button>
            <button type="button" className="underline" onClick={forget}>
              {t.discardCopy}
            </button>
          </div>
        </div>
      )}

      <label className="grid gap-1">
        {t.title}
        <input
          className="field text-xl"
          value={draft.title}
          maxLength={150}
          onChange={(event) => change({ title: event.target.value })}
        />
      </label>

      <div className="grid gap-1">
        <span aria-hidden="true">{t.text}</span>
        <Editor
          key={version}
          initial={draft.html}
          onChange={(html) => change({ html })}
        />
      </div>

      <ImageField
        value={draft}
        url={picture}
        onChange={change}
        onUpload={setPicture}
      />

      <label className="grid gap-1">
        {t.summary}
        <textarea
          className="field"
          rows={2}
          maxLength={300}
          value={draft.summary}
          onChange={(event) => change({ summary: event.target.value })}
        />
      </label>

      <div className="flex flex-wrap items-end gap-6">
        <label className="grid gap-1">
          {t.date}
          <input
            type="date"
            className="field scheme-dark"
            value={draft.date}
            onChange={(event) => change({ date: event.target.value })}
          />
        </label>
        <label className="flex items-center gap-3 py-3">
          <input
            type="checkbox"
            className="size-5 accent-accent"
            checked={draft.featured}
            onChange={(event) => change({ featured: event.target.checked })}
          />
          {t.featured}
        </label>
      </div>

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-3 border-t border-surface bg-page py-4">
        <button
          type="button"
          disabled={busy}
          className="button"
          onClick={() => act('publish')}
        >
          {online ? t.update : t.publish}
        </button>
        <button
          type="button"
          disabled={busy}
          className="field w-auto cursor-pointer"
          onClick={() => act('preview')}
        >
          {t.preview}
        </button>
        <button
          type="button"
          disabled={busy}
          className="field w-auto cursor-pointer"
          onClick={() => act('save')}
        >
          {online ? t.saveOnly : t.saveDraft}
        </button>
        {story?.pending && (
          <button type="button" className="underline" onClick={discardChanges}>
            {t.discardChanges}
          </button>
        )}
        <p role="status" className="text-sm text-soft">
          {message}
        </p>
      </div>
    </div>
  )
}
