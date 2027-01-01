import { texts } from '../content/texts'

// Apagar não tem volta: além de clicar, é preciso escrever a palavra.
export function confirmPurge(title: string) {
  const typed = window.prompt(texts.admin.stories.confirmPurge(title))
  return (
    typed?.trim().toUpperCase() === texts.admin.stories.purgeWord.toUpperCase()
  )
}
