import { useState } from 'react'
import { data, useFetcher } from 'react-router'
import { texts } from '../../content/texts'
import { formatDate } from '../../lib/text'
import { listSubscribers } from '../../server/admin-inbox.server'
import { requireAdmin } from '../../server/auth.server'
import type { Route } from './+types/subscribers'

export async function loader({ request }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  return data({ subscribers: await listSubscribers() }, { headers })
}

const t = texts.admin.subscribers

export default function Subscribers({ loaderData }: Route.ComponentProps) {
  const fetcher = useFetcher()
  const { subscribers } = loaderData
  const [copied, setCopied] = useState('')
  const copyAll = () =>
    navigator.clipboard
      .writeText(subscribers.map((item) => item.email).join(', '))
      .then(() => setCopied(t.copied))
      .catch(() => setCopied(t.copyFailed))
  return (
    <>
      <h1 className="text-4xl">{t.title}</h1>
      <p className="mt-2 text-soft">{t.total(subscribers.length)}</p>
      {subscribers.length > 0 && (
        <>
          <p className="mt-2 text-sm text-muted">{t.help}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="button" onClick={copyAll}>
              {t.copyAll}
            </button>
            <a href="/admin/api/inscritos" download className="underline">
              {t.export}
            </a>
          </div>
          <p role="status" className="mt-2 text-sm text-soft">
            {copied}
          </p>
        </>
      )}
      <ul className="mt-6 grid gap-2">
        {subscribers.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center gap-3 bg-surface p-3"
          >
            <span className="mr-auto break-all">{item.email}</span>
            <span className="text-sm text-muted">
              {formatDate(item.consentiu_em)}
            </span>
            <a
              href={`mailto:${encodeURIComponent(item.email).replace('%40', '@')}`}
              className="border border-[#8a8a8a] px-4 py-2 text-sm hover:border-accent"
            >
              {t.write}
            </a>
            <button
              type="button"
              className="cursor-pointer border border-[#8a8a8a] px-4 py-2 text-sm"
              onClick={() => {
                if (window.confirm(t.confirmRemove(item.email))) {
                  fetcher.submit(
                    { intent: 'delete-subscriber', id: item.id },
                    { method: 'post', action: '/admin/api/caixa' },
                  )
                }
              }}
            >
              {t.remove}
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
