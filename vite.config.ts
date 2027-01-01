import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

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
    // carregar separadas; no build elas vão embutidas no próprio servidor.
    ssr: {
      noExternal:
        command === 'build'
          ? [
              'sanitize-html',
              'htmlparser2',
              'domhandler',
              'domutils',
              'dom-serializer',
              'domelementtype',
              'entities',
            ]
          : [],
    },
  }
})
