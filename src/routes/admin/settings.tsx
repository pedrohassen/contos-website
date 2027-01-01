import { useState } from 'react'
import { data, useFetcher, useRevalidator } from 'react-router'
import { ImageField } from '../../components/ImageField'
import { texts } from '../../content/texts'
import { effects } from '../../data/effects'
import { FONTS } from '../../lib/appearance'
import { buildBackup } from '../../lib/backup'
import { RED_MODES, type RedMode } from '../../lib/lights'
import { dayOf } from '../../lib/story-draft'
import { formatDate } from '../../lib/text'
import { getSettings } from '../../server/admin-settings.server'
import { requireAdmin } from '../../server/auth.server'
import { imageUrl } from '../../server/db.server'
import type { Route } from './+types/settings'

export async function loader({ request }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  const saved = await getSettings()
  const photo = saved.foto ? imageUrl(saved.foto, 'grande') : ''
  return data({ saved, photo }, { headers })
}

const t = texts.admin.settings

const fields = [
  { name: 'nome', label: t.name, max: 60, type: 'text' },
  { name: 'subtitulo', label: t.subtitle, max: 60, type: 'text' },
  { name: 'email', label: t.email, max: 200, type: 'email' },
  { name: 'facebook', label: t.facebook, max: 300, type: 'url' },
] as const

export default function Settings({ loaderData }: Route.ComponentProps) {
  const { saved, photo } = loaderData
  const fetcher = useFetcher<{ error: keyof typeof t.errors | null }>()
  const [picture, setPicture] = useState(photo)
  const [image, setImage] = useState({
    image: saved.foto ?? '',
    imageAlt: saved.foto_alt ?? '',
    focusX: 0.5,
    focusY: 0.5,
  })

  return (
    <>
      <h1 className="text-4xl">{t.title}</h1>
      <p className="mt-2 text-soft">{t.help}</p>
      <fetcher.Form
        method="post"
        action="/admin/api/config"
        className="mt-6 grid gap-5"
      >
        <input type="hidden" name="image" value={image.image} />
        <input type="hidden" name="imageAlt" value={image.imageAlt} />
        {fields.map((field) => (
          <label key={field.name} className="grid gap-1">
            {field.label}
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              maxLength={field.max}
              defaultValue={saved[field.name]}
              className="field"
            />
          </label>
        ))}
        <label className="grid gap-1">
          {t.bio}
          <textarea
            id="bio"
            name="bio"
            rows={8}
            maxLength={5000}
            defaultValue={saved.bio}
            className="field"
          />
          <span className="text-sm text-muted">
            {texts.admin.works.synopsisHelp}
          </span>
        </label>
        <ImageField
          legend={t.photo}
          shape="cover"
          value={image}
          url={picture}
          onChange={(patch) => setImage((value) => ({ ...value, ...patch }))}
          onUpload={setPicture}
        />
        <label className="grid max-w-56 gap-1">
          {t.letters}
          <input
            name="letras_icone"
            maxLength={2}
            defaultValue={saved.letras_icone}
            className="field uppercase"
          />
          <span className="text-sm text-muted">{t.lettersHelp}</span>
        </label>
        <fieldset className="grid gap-2 border border-surface p-4">
          <legend className="px-2">{t.font}</legend>
          {FONTS.map((font) => (
            <label key={font} className="flex items-center gap-3 py-2">
              <input
                type="radio"
                name="fonte"
                value={font}
                defaultChecked={(saved.fonte ?? effects.font) === font}
                className="size-5 accent-accent"
              />
              <span
                data-fonte={font}
                className="flex flex-wrap items-baseline gap-3"
              >
                <span className="font-title text-3xl [font-weight:var(--title-weight)]">
                  {saved.nome || t.fontSample}
                </span>
                <span className="text-sm text-muted">{t.fonts[font]}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset className="grid gap-2 border border-surface p-4">
          <legend className="px-2">{t.effects}</legend>
          {(
            [
              ['efeito_barra', t.readingBar],
              ['efeito_tremer', t.tremble],
            ] as const
          ).map(([name, label]) => (
            <label key={name} className="flex items-center gap-3 py-2">
              <input
                type="checkbox"
                name={name}
                value="sim"
                defaultChecked={saved[name] !== 'nao'}
                className="size-5 accent-accent"
              />
              {label}
            </label>
          ))}
          <label className="grid max-w-xs gap-1 py-2">
            {t.redLight}
            <select
              name="efeito_vermelha"
              defaultValue={saved.efeito_vermelha ?? effects.redLight}
              className="field"
            >
              {(Object.keys(RED_MODES) as RedMode[]).map((mode) => (
                <option key={mode} value={mode}>
                  {t.redModes[mode]}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={fetcher.state !== 'idle'}
            className="button"
          >
            {t.save}
          </button>
          <p role="status" className="text-sm text-soft">
            {fetcher.data &&
              (fetcher.data.error ? t.errors[fetcher.data.error] : t.saved)}
          </p>
        </div>
      </fetcher.Form>
      <BackupSection last={saved.ultimo_backup} />
    </>
  )
}

function BackupSection({ last }: { last?: string }) {
  const [status, setStatus] = useState('')
  const [working, setWorking] = useState(false)
  const revalidator = useRevalidator()

  async function download() {
    setWorking(true)
    setStatus(t.backup.working)
    try {
      const url = URL.createObjectURL(await buildBackup())
      const link = document.createElement('a')
      link.href = url
      link.download = `backup-${dayOf(new Date())}.zip`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
      await fetch('/admin/api/backup', { method: 'POST' })
      setStatus(t.backup.done)
      revalidator.revalidate()
    } catch {
      setStatus(t.backup.failed)
    } finally {
      setWorking(false)
    }
  }

  return (
    <section className="mt-12 border-t border-surface pt-6">
      <h2 className="text-2xl">{t.backup.title}</h2>
      <p className="mt-2 text-soft">{t.backup.help}</p>
      <p className="mt-2 text-sm text-muted">
        {last ? t.backup.last(formatDate(last)) : t.backup.never}
      </p>
      <button
        type="button"
        disabled={working}
        onClick={download}
        className="button mt-3"
      >
        {t.backup.button}
      </button>
      <p role="status" className="mt-2 text-sm text-soft">
        {status}
      </p>
    </section>
  )
}
