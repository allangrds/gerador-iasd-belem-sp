import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { Home } from './pages/Home/Home'
import { BulletinEditor } from './tools/bulletin/Editor'
import { AgendaEditor } from './tools/instagram-agenda/Editor'
import { WhatsappEditor } from './tools/whatsapp-messages/Editor'
import { ThumbnailEditor } from './tools/youtube-thumbnail/Editor'

import { ImageGeneratorEditor } from './tools/image-generator/Editor'

const LogoEditor = lazy(() =>
  import('./tools/logo-generator/Editor').then((module) => ({
    default: module.LogoEditor,
  }))
)

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="gerador-de-imagens" element={<ImageGeneratorEditor />} />
        <Route path="thumbnail-youtube" element={<ThumbnailEditor />} />
        <Route path="boletim" element={<BulletinEditor />} />
        <Route path="agenda-instagram" element={<AgendaEditor />} />
        <Route path="mensagens-whatsapp" element={<WhatsappEditor />} />
        <Route
          path="gerador-de-logotipo"
          element={
            <Suspense fallback={<p role="status">Carregando gerador…</p>}>
              <LogoEditor />
            </Suspense>
          }
        />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  )
}
