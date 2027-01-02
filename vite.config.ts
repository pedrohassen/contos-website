import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

const SANITIZER =
  'sanitize-html escape-string-regexp htmlparser2 domelementtype domhandler domutils dom-serializer entities is-plain-object launder dayjs postcss nanoid picocolors source-map-js'.split(
    ' ',
  )

export default defineConfig(({ mode, command }) => {
  // Lê o .env.local para o servidor. Sem o prefixo VITE_, nada vai ao navegador.
  Object.assign(
    process.env,
    loadEnv(mode, process.cwd(), [
      'SUPABASE_',
      'ADMIN_',
      'TURNSTILE_',
      'CRON_',
    ]),
  )
  return {
    plugins: [tailwindcss(), reactRouter()],
    // A limpeza de HTML usa bibliotecas que o servidor da Vercel não consegue
    // carregar separadas. No build, ela e tudo de que depende vão embutidos.
    ssr: { noExternal: command === 'build' ? SANITIZER : [] },
  }
})
