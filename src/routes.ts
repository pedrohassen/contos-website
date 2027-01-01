import {
  index,
  layout,
  route,
  type RouteConfig,
} from '@react-router/dev/routes'

export default [
  layout('routes/site-layout.tsx', [
    index('routes/home.tsx'),
    route('contos', 'routes/stories.tsx'),
    route('contos/:slug', 'routes/story.tsx'),
    route('livros', 'routes/works.tsx', { id: 'books' }),
    route('livros/:slug', 'routes/work.tsx', { id: 'book' }),
    route('gibis', 'routes/works.tsx', { id: 'comics' }),
    route('gibis/:slug', 'routes/work.tsx', { id: 'comic' }),
    route('sobre', 'routes/about.tsx'),
    route('contato', 'routes/contact.tsx'),
    route('privacidade', 'routes/privacy.tsx'),
  ]),
  route('admin', 'routes/admin/layout.tsx', [
    index('routes/admin/home.tsx'),
    route('contos', 'routes/admin/stories.tsx'),
    route('contos/:id', 'routes/admin/editor.tsx'),
  ]),
  route('admin/previa', 'routes/admin/preview.ts'),
  route('admin/api/contos', 'routes/admin/api-stories.ts'),
  route('admin/api/imagens', 'routes/admin/api-images.ts'),
  route('admin/entrar', 'routes/admin/login.tsx'),
  route('admin/entrar/google', 'routes/admin/google.ts'),
  route('admin/auth/callback', 'routes/admin/callback.ts'),
  route('admin/sair', 'routes/admin/logout.ts'),
  route('sitemap.xml', 'routes/sitemap.ts'),
  route('rss.xml', 'routes/rss.ts'),
  route('robots.txt', 'routes/robots.ts'),
] satisfies RouteConfig
