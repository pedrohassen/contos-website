type PageMeta = {
  title?: string
  description: string
  url: string
  image?: string
  siteName: string
}

export function pageMeta({
  title,
  description,
  url,
  image = '/art/conto.svg',
  siteName,
}: PageMeta) {
  const { origin, pathname } = new URL(url)
  const fullTitle = title ? `${title} | ${siteName}` : siteName
  const canonical = origin + pathname
  return [
    { title: fullTitle },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: canonical },
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: description },
    { property: 'og:url', content: canonical },
    { property: 'og:image', content: new URL(image, origin).href },
  ]
}
