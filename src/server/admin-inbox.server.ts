// Mensagens e inscritos. Só chamar depois de requireAdmin.
import { check, db } from './db.server'

export type Message = {
  id: number
  nome: string
  email: string
  telefone: string | null
  assunto: string
  mensagem: string
  lida: boolean
  criado_em: string
}

export type Subscriber = { id: number; email: string; consentiu_em: string }

export async function listMessages() {
  return check(
    await db()
      .from('mensagens')
      .select('*')
      .order('criado_em', { ascending: false })
      .limit(500),
  ) as unknown as Message[]
}

export async function setRead(id: number, read: boolean) {
  check(await db().from('mensagens').update({ lida: read }).eq('id', id))
}

export async function listSubscribers() {
  // O banco devolve até 1000 linhas por vez.
  const all: Subscriber[] = []
  for (let from = 0; ; from += 1000) {
    const page = check(
      await db()
        .from('inscritos')
        .select('*')
        .order('id', { ascending: false })
        .range(from, from + 999),
    ) as unknown as Subscriber[]
    all.push(...page)
    if (page.length < 1000) return all
  }
}

export async function remove(table: 'mensagens' | 'inscritos', id: number) {
  check(await db().from(table).delete().eq('id', id))
}
