import { data, useFetcher } from 'react-router'
import { texts } from '../../content/texts'
import { formatDate } from '../../lib/text'
import { listMessages, type Message } from '../../server/admin-inbox.server'
import { requireAdmin } from '../../server/auth.server'
import type { Route } from './+types/messages'

export async function loader({ request }: Route.LoaderArgs) {
  const { headers } = await requireAdmin(request)
  return data({ messages: await listMessages() }, { headers })
}

const t = texts.admin.messages
const action = 'cursor-pointer border border-[#8a8a8a] px-4 py-2'

function Item({ message }: { message: Message }) {
  const fetcher = useFetcher()
  const run = (intent: string) =>
    fetcher.submit(
      { intent, id: message.id },
      { method: 'post', action: '/admin/api/caixa' },
    )

  return (
    <li className="bg-surface">
      <details
        onToggle={(event) => {
          // Abrir já conta como lida.
          if (event.currentTarget.open && !message.lida) run('read')
        }}
      >
        <summary className="p-4">
          <span className={message.lida ? '' : 'font-bold'}>
            {message.assunto}
          </span>
          <span className="block text-sm text-muted">
            {message.nome} · {formatDate(message.criado_em)}
            {!message.lida && ` · ${t.unread}`}
          </span>
        </summary>
        <div className="grid gap-3 px-4 pb-4">
          <p className="text-sm">
            <a href={`mailto:${message.email}`} className="underline">
              {message.email}
            </a>
            {message.telefone && ` · ${message.telefone}`}
          </p>
          <p className="break-words whitespace-pre-wrap">{message.mensagem}</p>
          <div className="flex flex-wrap gap-2 text-sm">
            <button
              type="button"
              className={action}
              onClick={() => run(message.lida ? 'unread' : 'read')}
            >
              {message.lida ? t.markUnread : t.markRead}
            </button>
            <button
              type="button"
              className={action}
              onClick={() => {
                if (window.confirm(t.confirmRemove)) run('delete-message')
              }}
            >
              {t.remove}
            </button>
          </div>
        </div>
      </details>
    </li>
  )
}

export default function Messages({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1 className="text-4xl">{t.title}</h1>
      {loaderData.messages.length === 0 && (
        <p className="mt-6 text-soft">{t.empty}</p>
      )}
      <ul className="mt-6 grid gap-3">
        {loaderData.messages.map((message) => (
          <Item key={message.id} message={message} />
        ))}
      </ul>
    </>
  )
}
