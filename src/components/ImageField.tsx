import { useState } from 'react'
import { texts } from '../content/texts'
import { MAX_UPLOAD, sniffImage } from '../lib/image'
import { resizeImage } from '../lib/resize'

const t = texts.admin.image

export type ImageValue = {
  image: string
  imageAlt: string
  focusX: number
  focusY: number
  imageWhole?: boolean
}

type Props = {
  value: ImageValue
  url: string
  onChange: (patch: Partial<ImageValue>) => void
  onUpload: (url: string) => void
  legend?: string
  // Conto é cortado em 16:9; capa e foto aparecem inteiras.
  shape?: 'card' | 'cover'
}

export function ImageField({
  value,
  url,
  onChange,
  onUpload,
  legend = t.legend,
  shape = 'card',
}: Props) {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const percent = (number: number) => Math.round(number * 100)
  const position = `${percent(value.focusX)}% ${percent(value.focusY)}%`

  async function send(file: File) {
    if (file.size > MAX_UPLOAD) return setStatus(t.tooBig)
    const start = new Uint8Array(await file.slice(0, 12).arrayBuffer())
    if (!sniffImage(start)) return setStatus(t.wrongType)
    setSending(true)
    setStatus(t.sending)
    try {
      const sizes = await resizeImage(file)
      const form = new FormData()
      form.set('grande', sizes.grande, 'grande')
      form.set('mini', sizes.mini, 'mini')
      const response = await fetch('/admin/api/imagens', {
        method: 'POST',
        body: form,
      })
      if (!response.ok) throw new Error(String(response.status))
      const result = await response.json()
      onUpload(result.url)
      onChange({ image: result.key, focusX: 0.5, focusY: 0.5 })
      setStatus(t.sent)
    } catch {
      setStatus(t.failed)
    } finally {
      setSending(false)
    }
  }

  return (
    <fieldset className="grid gap-3 border border-surface p-4">
      <legend className="px-2">{legend}</legend>
      <label className="grid gap-1">
        {value.image ? t.replace : t.choose}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={sending}
          className="field"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) send(file)
            event.target.value = ''
          }}
        />
      </label>
      <p role="status" className="text-sm text-soft">
        {status}
      </p>

      {value.image && url && (
        <>
          {shape === 'cover' ? (
            <img src={url} alt="" className="w-40" />
          ) : (
            <>
              <label className="flex items-center gap-3 py-1">
                <input
                  type="checkbox"
                  checked={value.imageWhole ?? false}
                  onChange={(event) =>
                    onChange({ imageWhole: event.target.checked })
                  }
                  className="size-5 accent-accent"
                />
                {t.whole}
              </label>
              {!value.imageWhole && (
                <>
                  <p className="text-sm text-muted">{t.cropHelp}</p>
                  {/* Com o teclado, o mesmo ajuste é feito pelos controles. */}
                  <img
                    src={url}
                    alt=""
                    className="h-auto w-full max-w-md cursor-crosshair"
                    onClick={(event) => {
                      const box = event.currentTarget.getBoundingClientRect()
                      onChange({
                        focusX: (event.clientX - box.left) / box.width,
                        focusY: (event.clientY - box.top) / box.height,
                      })
                    }}
                  />
                  {(['focusX', 'focusY'] as const).map((axis) => (
                    <label key={axis} className="grid max-w-md gap-1 text-sm">
                      {t[axis]}
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={percent(value[axis])}
                        className="accent-accent"
                        onChange={(event) =>
                          onChange({ [axis]: Number(event.target.value) / 100 })
                        }
                      />
                    </label>
                  ))}
                </>
              )}
              <p className="text-sm text-muted">{t.cardPreview}</p>
              <img
                src={url}
                alt=""
                className={`aspect-video w-full max-w-xs ${value.imageWhole ? 'bg-band object-contain' : 'object-cover'}`}
                style={{ objectPosition: position }}
              />
            </>
          )}
          <label className="grid gap-1">
            {t.alt}
            <input
              className="field"
              maxLength={200}
              value={value.imageAlt}
              onChange={(event) => onChange({ imageAlt: event.target.value })}
            />
            <span className="text-sm text-muted">{t.altHelp}</span>
          </label>
          <button
            type="button"
            className="justify-self-start underline"
            onClick={() => onChange({ image: '', imageAlt: '' })}
          >
            {t.remove}
          </button>
        </>
      )}
    </fieldset>
  )
}
