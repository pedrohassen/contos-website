import { useEffect, useState } from 'react'
import { nextLight, redChance, type Light, type RedMode } from '../lib/lights'

// Triângulos da malha que falham como lâmpadas com defeito, um de cada vez.
// Cada um encaixa na grade de 120 x 208 px desenhada em `.night`.
// Sem JavaScript, ou com "reduzir movimento", fica só a malha.
export function FailingLights({
  onlyRed = false,
  mode = 'frequente',
}: {
  onlyRed?: boolean
  mode?: RedMode
}) {
  const [light, setLight] = useState<(Light & { id: number }) | null>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: ReturnType<typeof setTimeout>
    let x = 50
    let id = 0
    // Começa "depois de uma vermelha", para a primeira ser sempre branca.
    let wasRed = true
    let lastRed = Date.now()
    const turnOn = () => {
      const chance = redChance(Date.now() - lastRed, wasRed, mode)
      const next = nextLight(x, onlyRed ? 1 : chance)
      if (next.red) lastRed = Date.now()
      x = next.x
      wasRed = next.red
      setLight({ ...next, id: id++ })
      timer = setTimeout(turnOn, next.duration + next.pause)
    }
    timer = setTimeout(turnOn, 600)
    return () => clearTimeout(timer)
  }, [onlyRed, mode])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      {light && (
        // A chave nova recria o elemento e reinicia a animação.
        <span
          key={light.id}
          className={`failing-light ${light.down ? 'failing-light-down' : ''} ${light.red ? 'failing-light-red' : ''}`}
          style={{
            left: `round(down, ${light.x}%, 120px)`,
            top: light.row * 208 + (light.down ? 0 : 104),
            animationName: `failing-${light.rhythm}`,
            animationDuration: `${light.duration}ms`,
          }}
        >
          {/* Linhas da malha iluminadas em volta. */}
          <i />
        </span>
      )}
    </div>
  )
}
