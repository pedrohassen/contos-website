// Regras dos formulários públicos. Texto grande demais é recusado, não cortado.
const EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/

const read = (form: FormData, name: string) =>
  String(form.get(name) ?? '').trim()

export const isEmail = (value: string) =>
  value.length <= 200 && EMAIL.test(value)

export function parseContact(form: FormData) {
  const values = {
    nome: read(form, 'nome'),
    email: read(form, 'email'),
    telefone: read(form, 'telefone'),
    assunto: read(form, 'assunto'),
    mensagem: read(form, 'mensagem'),
  }
  const valid =
    values.nome.length > 0 &&
    values.nome.length <= 100 &&
    isEmail(values.email) &&
    values.telefone.length <= 30 &&
    values.assunto.length > 0 &&
    values.assunto.length <= 150 &&
    values.mensagem.length > 0 &&
    values.mensagem.length <= 5000
  return valid ? values : null
}

export const parseSubscription = (form: FormData) => {
  const email = read(form, 'email').toLowerCase()
  return isEmail(email) ? email : null
}

// Envios aceitos por hora: do mesmo endereço e do site inteiro.
export const LIMITS = { mine: 5, all: 100 }

export const overLimit = (mine: number, all: number) =>
  mine >= LIMITS.mine || all >= LIMITS.all

// Endereço de quem envia, conforme informado pela hospedagem.
export const clientIp = (headers: Headers) =>
  headers.get('x-real-ip') ??
  headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
  'local'

// Planilhas tratam células começadas por estes sinais como fórmulas.
const cell = (value: string) =>
  `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`

// O marcador inicial faz o Excel ler os acentos corretamente.
export const toCsv = (rows: string[][]) =>
  '\uFEFF' + rows.map((row) => row.map(cell).join(';')).join('\r\n')
