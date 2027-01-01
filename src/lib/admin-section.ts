import { texts } from '../content/texts'

// Livros e gibis usam as mesmas telas do painel; o endereço diz qual é.
export function adminSection(url: string) {
  const comics = /^\/admin\/gibis(\/|$)/.test(new URL(url).pathname)
  return comics
    ? { type: 'gibi' as const, path: '/gibis', ...texts.admin.works.gibi }
    : { type: 'livro' as const, path: '/livros', ...texts.admin.works.livro }
}
