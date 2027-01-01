import { useEffect, useState } from 'react'
import { data, Link, redirect, useFetcher, useNavigate } from 'react-router'
import { ImageField } from '../../components/ImageField'
import { texts } from '../../content/texts'
import { adminSection } from '../../lib/admin-section'
import { getAdminWork } from '../../server/admin-works.server'
import { requireAdmin } from '../../server/auth.server'
import { imageUrl } from '../../server/db.server'
import type { Route } from './+types/work'

export async function loader({ request, params }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  const section = adminSection(request.url)
  const work =
    params.id === 'novo'
      ? null
      : await getAdminWork(section.type, Number(params.id) || 0)
  if (!work && params.id !== 'novo') {
    throw redirect(`/admin${section.path}`, { headers })
  }
  const image = work?.image ? imageUrl(work.image, 'grande') : ''
  return data({ section, work, image }, { headers })
}

const t = texts.admin.works

export default function AdminWork({
  loaderData,
  params,
}: Route.ComponentProps) {
  return (
    <WorkForm key={`${loaderData.section.type}-${params.id}`} {...loaderData} />
  )
}

function WorkForm({
  section,
  work,
  image,
}: Route.ComponentProps['loaderData']) {
  const fetcher = useFetcher<{
    id?: number
    intent?: string
    error?: keyof typeof t.errors
  }>()
  const navigate = useNavigate()
  const [picture, setPicture] = useState(image)
  const [cover, setCover] = useState({
    image: work?.image ?? '',
    imageAlt: work?.imageAlt ?? '',
    focusX: 0.5,
    focusY: 0.5,
  })
  const result = fetcher.data
  const online = work?.status === 'publicado'
  const base = `/admin${section.path}`

  useEffect(() => {
    if (!work && result?.id) {
      navigate(`${base}/${result.id}`, { replace: true })
    }
  }, [work, result, base, navigate])

  return (
    <fetcher.Form
      method="post"
      action="/admin/api/obras"
      className="grid gap-5"
    >
      <Link to={base} className="justify-self-start underline">
        {t.back}
      </Link>
      <h1 className="text-4xl">{work ? section.edit : section.create}</h1>
      {online && <p className="text-soft">{t.onlineNotice}</p>}
      <input type="hidden" name="type" value={section.type} />
      <input type="hidden" name="id" value={work?.id ?? ''} />
      <input type="hidden" name="image" value={cover.image} />
      <input type="hidden" name="imageAlt" value={cover.imageAlt} />

      <label className="grid gap-1">
        {t.title}
        <input
          name="title"
          className="field text-xl"
          maxLength={150}
          required
          defaultValue={work?.title}
        />
      </label>
      <ImageField
        legend={t.cover}
        shape="cover"
        value={cover}
        url={picture}
        onChange={(patch) => setCover((value) => ({ ...value, ...patch }))}
        onUpload={setPicture}
      />
      <label className="grid gap-1">
        {t.synopsis}
        <textarea
          name="synopsis"
          className="field"
          rows={8}
          maxLength={5000}
          defaultValue={work?.synopsis}
        />
        <span className="text-sm text-muted">{t.synopsisHelp}</span>
      </label>
      <label className="grid gap-1">
        {t.buttonText}
        <input
          name="buttonText"
          className="field"
          maxLength={40}
          defaultValue={work ? work.buttonText : t.buttonExample}
        />
      </label>
      <label className="grid gap-1">
        {t.buttonUrl}
        <input
          name="buttonUrl"
          type="url"
          className="field"
          maxLength={500}
          placeholder="https://"
          defaultValue={work?.buttonUrl}
        />
        <span className="text-sm text-muted">{t.urlHelp}</span>
      </label>
      <label className="grid max-w-40 gap-1">
        {t.order}
        <input
          name="order"
          type="number"
          min={0}
          max={9999}
          className="field"
          defaultValue={work?.order ?? 0}
        />
      </label>

      <div className="flex flex-wrap items-center gap-3 border-t border-surface py-4">
        <button
          type="submit"
          name="intent"
          value="publish"
          disabled={fetcher.state !== 'idle'}
          className="button"
        >
          {online ? texts.admin.editor.update : texts.admin.editor.publish}
        </button>
        <button
          type="submit"
          name="intent"
          value="save"
          disabled={fetcher.state !== 'idle'}
          className="field w-auto cursor-pointer"
        >
          {online ? t.unpublish : texts.admin.editor.saveDraft}
        </button>
        <p role="status" className="text-sm text-soft">
          {result?.error
            ? t.errors[result.error]
            : result?.intent === 'publish'
              ? t.published
              : result?.intent === 'save'
                ? t.saved
                : ''}
        </p>
      </div>
    </fetcher.Form>
  )
}
