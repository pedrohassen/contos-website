import { Outlet, useLocation, useRouteLoaderData } from 'react-router'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { Newsletter } from '../components/Newsletter'
import { PreviewBar } from '../components/PreviewBar'
import { texts } from '../content/texts'

export default function SiteLayout() {
  const { pathname } = useLocation()
  const preview = useRouteLoaderData<{ preview: boolean }>('root')?.preview
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only z-30 bg-band p-3 focus:not-sr-only focus:absolute"
      >
        {texts.skip}
      </a>
      <Header pathname={pathname} />
      <main id="conteudo" className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Newsletter />
      <Footer />
      {preview && <PreviewBar key={pathname} />}
    </div>
  )
}
