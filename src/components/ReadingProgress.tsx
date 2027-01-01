import { useEffect, useRef, type RefObject } from 'react'
import { readingProgress } from '../lib/progress'

// Fio vermelho no topo da tela. Sem JavaScript, não aparece.
export function ReadingProgress({
  target,
}: {
  target: RefObject<HTMLElement | null>
}) {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const update = () => {
      if (!target.current || !bar.current) return
      const { bottom } = target.current.getBoundingClientRect()
      const done = readingProgress(bottom, window.innerHeight, window.scrollY)
      bar.current.style.transform = `scaleX(${done})`
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [target])

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="reading-progress fixed inset-x-0 top-0 z-30 h-[3px] origin-left bg-accent"
      style={{ transform: 'scaleX(0)' }}
    />
  )
}
