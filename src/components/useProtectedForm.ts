import { useEffect, useRef, useState } from 'react'
import { useFetcher } from 'react-router'
import type { FormResult } from '../server/public-forms.server'

// O que o contato e a newsletter têm em comum.
export function useProtectedForm() {
  const fetcher = useFetcher<{ result: FormResult }>()
  const form = useRef<HTMLFormElement>(null)
  const [started, setStarted] = useState(false)
  const [token, setToken] = useState('')
  const [round, setRound] = useState(0)
  const result = fetcher.state === 'idle' ? fetcher.data?.result : undefined

  // Cada código vale um envio só: a cada resposta, um widget novo.
  const [seen, setSeen] = useState(fetcher.data)
  if (seen !== fetcher.data) {
    setSeen(fetcher.data)
    setRound(round + 1)
  }

  useEffect(() => {
    if (fetcher.data?.result === 'sent') form.current?.reset()
  }, [fetcher.data])

  return {
    fetcher,
    form,
    result,
    started,
    round,
    token,
    setToken,
    start: () => setStarted(true),
    disabled: !token || fetcher.state !== 'idle',
  }
}
