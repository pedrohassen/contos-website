import { useEffect, useRef } from 'react'
import { useRouteLoaderData } from 'react-router'

type TurnstileApi = {
  render: (element: HTMLElement, options: object) => string
  remove: (id: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let loading: Promise<void> | undefined

function load() {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.onload = () => resolve()
    script.onerror = () => {
      loading = undefined
      reject(new Error('turnstile'))
    }
    document.head.append(script)
  })
  return loading
}

// Só é montado quando a pessoa começa a preencher o formulário, para o script
// da Cloudflare não pesar nas outras páginas. Para um novo código, trocar a key.
export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const key = useRouteLoaderData<{ turnstileKey: string }>('root')?.turnstileKey

  useEffect(() => {
    let widget: string | undefined
    let cancelled = false
    load().then(() => {
      if (cancelled || !box.current || !window.turnstile || !key) return
      widget = window.turnstile.render(box.current, {
        sitekey: key,
        theme: 'dark',
        size: 'flexible',
        // A caixa só aparece quando é preciso clicar.
        appearance: 'interaction-only',
        callback: onToken,
        'expired-callback': () => onToken(''),
        'error-callback': () => onToken(''),
      })
    })
    return () => {
      cancelled = true
      if (widget) window.turnstile?.remove(widget)
      onToken('')
    }
  }, [key, onToken])

  return <div ref={box} />
}
