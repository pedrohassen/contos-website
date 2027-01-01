const escape = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

export const sitemapXml = (origin: string, paths: string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `<url><loc>${escape(origin + path)}</loc></url>`).join('\n')}
</urlset>
`

type Item = { path: string; title: string; summary: string; date: string }

export const rssXml = (
  origin: string,
  channel: { title: string; description: string },
  items: Item[],
) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
<title>${escape(channel.title)}</title>
<link>${escape(origin)}</link>
<description>${escape(channel.description)}</description>
<language>pt-BR</language>
${items
  .map((item) => {
    const link = escape(origin + item.path)
    return `<item><title>${escape(item.title)}</title><link>${link}</link><guid>${link}</guid><description>${escape(item.summary)}</description><pubDate>${new Date(item.date).toUTCString()}</pubDate></item>`
  })
  .join('\n')}
</channel>
</rss>
`
