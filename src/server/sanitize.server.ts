import sanitizeHtml from 'sanitize-html'

// Lista de permissões: só o que o editor oferece, sem nenhum atributo.
export const cleanHtml = (html: string) =>
  sanitizeHtml(html, {
    allowedTags: ['p', 'br', 'strong', 'em', 'h2', 'h3', 'blockquote', 'hr'],
    allowedAttributes: {},
    transformTags: { b: 'strong', i: 'em' },
  }).replace(/<p>(\s|&nbsp;|<br \/>)*<\/p>/g, '') // linhas vazias do Word
