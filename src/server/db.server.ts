import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { imagePath } from '../lib/image'

// Único lugar que conhece o Supabase: trocar de serviço mexe só em src/server.
let client: SupabaseClient | undefined

export function db() {
  if (client) return client
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url || !key) {
    throw new Error(
      'Faltam SUPABASE_URL e SUPABASE_SECRET_KEY. Veja o .env.example.',
    )
  }
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return client
}

// Imagens são guardadas como <id>/grande.webp e <id>/mini.webp (ou .jpg).
export const imageUrl = (key: string, size: 'grande' | 'mini') =>
  db().storage.from('imagens').getPublicUrl(imagePath(key, size)).data.publicUrl

// Interrompe a página com erro quando a consulta falha, sem esconder o motivo.
export function check<T>(result: {
  data: T
  error: { message: string } | null
}) {
  if (result.error) throw new Error(`Banco: ${result.error.message}`)
  return result.data
}
