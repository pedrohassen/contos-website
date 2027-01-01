import { texts } from '../content/texts'

// As rotas de livros e gibis usam os mesmos arquivos; o endereço diz qual é.
export function sectionFor(url: string) {
  const comics = new URL(url).pathname.startsWith('/gibis')
  return comics
    ? {
        type: 'gibi' as const,
        path: '/gibis',
        back: texts.work.backComics,
        ...texts.pages.comics,
      }
    : {
        type: 'livro' as const,
        path: '/livros',
        back: texts.work.backBooks,
        ...texts.pages.books,
      }
}
