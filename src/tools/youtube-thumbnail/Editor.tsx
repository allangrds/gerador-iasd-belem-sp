import { DraftStatus } from '../../components/DraftStatus'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Button, spinnerClassName } from '../../components/Button'
import { TextAreaField, TextField } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { Segmented } from '../../components/Segmented'
import { Toast } from '../../components/Toast'
import { ArtCanvas } from './art/ArtCanvas'
import type { ArtId } from './art'
import styles from './Editor.module.css'
import {
  EXPORT_HEIGHT,
  EXPORT_WIDTH,
  buildFileName,
  countTitleLines,
  downloadDataUrl,
  renderArtJpeg,
  renderJpeg,
} from './exportImage'
import { PhotoInput } from './PhotoInput'
import { ThumbnailArt } from './ThumbnailArt'
import { TITLE_MAX_LENGTH, useThumbnailForm } from './useThumbnailForm'
import type {
  EventLayout,
  PrayerLayout,
  ThumbnailKind,
} from './useThumbnailForm'
import { YouTubeListPreview } from './YouTubeListPreview'

const MAX_TITLE_LINES = 2
const TOAST_DURATION = 4000

const KINDS: { value: ThumbnailKind; label: string }[] = [
  { value: 'sermon', label: 'Sermão' },
  { value: 'prayer', label: 'Semana de Oração' },
  { value: 'event', label: 'Evento' },
]

const PRAYER_LAYOUTS: { value: PrayerLayout; label: string }[] = [
  { value: 'seal', label: 'Com selo' },
  { value: 'theme', label: 'Tema em destaque' },
  { value: 'split', label: 'Dividido' },
]

const EVENT_LAYOUTS: { value: EventLayout; label: string }[] = [
  { value: 'talk', label: 'Palestra' },
  { value: 'band', label: 'Tarja' },
  { value: 'speaker', label: 'Palestrante em foco' },
]

const PREACHER_HINT = 'Inclua o tratamento: Pr., Ev., Ir., Dr.'

// What the shared fields are called in each type.
const KIND_TEXT: Record<
  ThumbnailKind,
  {
    title: string
    preacher: string
    preacherHint: string
    photo: string
    missing: string
    videoPrefix: string
  }
> = {
  sermon: {
    title: 'Título da mensagem',
    preacher: 'Nome do pregador',
    preacherHint: PREACHER_HINT,
    photo: 'Foto do pregador',
    missing: 'Preencha o título e o nome do pregador para baixar.',
    videoPrefix: 'Culto',
  },
  prayer: {
    title: 'Título do dia',
    preacher: 'Nome do pregador',
    preacherHint: `Opcional. ${PREACHER_HINT}`,
    photo: 'Imagem de fundo ou foto',
    missing: 'Preencha o tema da semana e o título do dia para baixar.',
    videoPrefix: 'Semana de Oração',
  },
  event: {
    title: 'Nome do evento',
    preacher: 'Palestrante ou organização',
    preacherHint: 'Opcional.',
    photo: 'Foto do palestrante ou do evento',
    missing: 'Preencha o tipo e o nome do evento para baixar.',
    videoPrefix: 'Evento',
  },
}

function describePosition(value: number) {
  if (value < 35) {
    return 'Mais acima'
  }

  if (value > 65) {
    return 'Mais abaixo'
  }

  return 'Centro'
}

// Uses the same line wrapping as the exported JPG.
function useTitleLines(title: string) {
  const [lines, setLines] = useState(0)

  useEffect(() => {
    let active = true

    countTitleLines(title)
      .then((count) => {
        if (active) {
          setLines(count)
        }
      })
      .catch(() => {
        // Without canvas or font loading the warning is just skipped.
      })

    return () => {
      active = false
    }
  }, [title])

  return lines
}

export function ThumbnailEditor() {
  const form = useThumbnailForm()
  const lines = useTitleLines(form.title)
  const [actualSize, setActualSize] = useState(false)
  const [rendering, setRendering] = useState(false)
  const [exportError, setExportError] = useState(false)
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null)

  useEffect(() => {
    if (!downloadedFile) {
      return undefined
    }

    const timeout = window.setTimeout(
      () => setDownloadedFile(null),
      TOAST_DURATION
    )

    return () => window.clearTimeout(timeout)
  }, [downloadedFile])

  const art = {
    title: form.title,
    preacher: form.preacher,
    photo: form.photo?.src,
    photoPositionY: form.photoPositionY,
  }
  const text = KIND_TEXT[form.kind]
  const artId: ArtId | null = {
    sermon: null,
    prayer: `prayer-${form.prayerLayout}` as const,
    event: `event-${form.eventLayout}` as const,
  }[form.kind]
  const photoSrc = form.photo?.src
  // Stable between renders, so the canvas preview only repaints when the content changes.
  const artData = useMemo(
    () => ({
      title: form.title,
      preacher: form.preacher,
      weekTheme: form.weekTheme,
      day: form.day,
      eventType: form.eventType,
      photo: photoSrc,
      photoPositionY: form.photoPositionY,
    }),
    [
      form.title,
      form.preacher,
      form.weekTheme,
      form.day,
      form.eventType,
      photoSrc,
      form.photoPositionY,
    ]
  )
  const preview = artId ? (
    <ArtCanvas id={artId} data={artData} />
  ) : (
    <ThumbnailArt {...art} />
  )

  async function handleDownload() {
    setRendering(true)
    setExportError(false)

    try {
      const dataUrl = artId
        ? await renderArtJpeg(artId, artData)
        : await renderJpeg(art)
      const fileName = buildFileName(form.title)

      downloadDataUrl(dataUrl, fileName)
      setDownloadedFile(fileName)
    } catch {
      setExportError(true)
    } finally {
      setRendering(false)
    }
  }

  if (!form.draft.ready) return <DraftStatus draft={form.draft} />
  return (
    <main className={styles.page}>
      <DraftStatus draft={form.draft} />
      <div className={styles.pageHead}>
        <div>
          <nav aria-label="Você está em" className={styles.breadcrumb}>
            <Link to="/">Ferramentas</Link>
            <span aria-hidden="true">/</span>
            <span>Thumbnail para YouTube</span>
          </nav>
          <h1 className={styles.pageTitle}>Thumbnail para YouTube</h1>
        </div>
        <span className={styles.live}>
          <span className={styles.liveDot} aria-hidden="true" />
          Pré-visualização ao vivo
        </span>
      </div>

      <div className={styles.workspace}>
        <div className={styles.main}>
          <section aria-label="Pré-visualização" className={styles.stage}>
            <div className={styles.stageBar}>
              <span className={styles.stageSize}>
                {EXPORT_WIDTH} × {EXPORT_HEIGHT} px · JPG
              </span>
              <div className={styles.zoom}>
                <button
                  type="button"
                  aria-pressed={!actualSize}
                  onClick={() => setActualSize(false)}
                >
                  Ajustar à tela
                </button>
                <button
                  type="button"
                  aria-pressed={actualSize}
                  onClick={() => setActualSize(true)}
                >
                  Tamanho real
                </button>
              </div>
            </div>
            <div className={styles.canvas}>
              <div
                className={`${styles.artFrame} ${actualSize ? styles.actualSize : ''}`}
              >
                {preview}
              </div>
            </div>
          </section>

          <YouTubeListPreview
            title={`${(form.kind === 'event' && form.eventType.trim()) || text.videoPrefix} · ${form.title || text.title}`}
          >
            {preview}
          </YouTubeListPreview>
        </div>

        <aside aria-label="Dados da thumbnail" className={styles.panel}>
          <h2 className={styles.panelTitle}>Dados da thumbnail</h2>

          <div className={styles.choice}>
            <span className={styles.choiceLabel}>Tipo</span>
            <Segmented
              label="Tipo"
              value={form.kind}
              options={KINDS}
              onChange={(kind) => form.update({ kind })}
            />
          </div>

          {form.kind === 'prayer' && (
            <>
              <div className={styles.choice}>
                <span className={styles.choiceLabel}>Layout</span>
                <Segmented
                  label="Layout"
                  value={form.prayerLayout}
                  options={PRAYER_LAYOUTS}
                  onChange={(prayerLayout) => form.update({ prayerLayout })}
                />
              </div>
              <TextField
                label="Tema da semana"
                value={form.weekTheme}
                maxLength={TITLE_MAX_LENGTH}
                autoComplete="off"
                onChange={(event) =>
                  form.update({ weekTheme: event.target.value })
                }
              />
              <TextField
                label="Encontro"
                value={form.day}
                maxLength={20}
                hint="Ex.: Dia 3 ou Dia 3 · Terça"
                autoComplete="off"
                onChange={(event) => form.update({ day: event.target.value })}
              />
            </>
          )}

          {form.kind === 'event' && (
            <>
              <div className={styles.choice}>
                <span className={styles.choiceLabel}>Layout</span>
                <Segmented
                  label="Layout"
                  value={form.eventLayout}
                  options={EVENT_LAYOUTS}
                  onChange={(eventLayout) => form.update({ eventLayout })}
                />
              </div>
              <TextField
                label="Tipo do evento"
                value={form.eventType}
                maxLength={30}
                hint="Ex.: Workshop, Feira, Palestra"
                autoComplete="off"
                onChange={(event) =>
                  form.update({ eventType: event.target.value })
                }
              />
            </>
          )}

          <TextAreaField
            label={text.title}
            rows={2}
            value={form.title}
            maxLength={TITLE_MAX_LENGTH}
            hint={
              form.kind === 'sermon'
                ? 'Até 2 linhas na arte fica melhor.'
                : undefined
            }
            onChange={(event) => form.update({ title: event.target.value })}
          />
          {form.kind === 'sermon' && lines > MAX_TITLE_LINES && (
            <p role="status" className={styles.warning}>
              <Icon name="warning" />O título ocupa {lines} linhas e pode cobrir
              o rosto. Tente encurtar.
            </p>
          )}

          <TextField
            label={text.preacher}
            value={form.preacher}
            hint={text.preacherHint}
            autoComplete="off"
            onChange={(event) => form.update({ preacher: event.target.value })}
          />

          <PhotoInput
            label={text.photo}
            source={form.photoSource}
            url={form.photoUrl}
            photo={form.photo}
            error={form.photoError}
            onSourceChange={form.setPhotoSource}
            onUrlChange={(photoUrl) => form.update({ photoUrl })}
            onUrlSubmit={form.loadFromUrl}
            onFile={form.loadFromFile}
            onRemove={form.removePhoto}
          />

          {form.photo && (
            <div className={styles.slider}>
              <div className={styles.sliderHead}>
                <label htmlFor="enquadramento">Enquadramento</label>
                <span className={styles.muted}>
                  {describePosition(form.photoPositionY)}
                </span>
              </div>
              <input
                id="enquadramento"
                type="range"
                min="0"
                max="100"
                value={form.photoPositionY}
                aria-describedby="enquadramento-dica"
                onChange={(event) =>
                  form.update({ photoPositionY: Number(event.target.value) })
                }
              />
              <span id="enquadramento-dica" className={styles.muted}>
                Arraste para mostrar mais acima ou mais abaixo da foto.
              </span>
            </div>
          )}

          <div className={styles.actions}>
            <div className={styles.downloadBar}>
              <Button
                large
                block
                disabled={!form.canExport || rendering}
                onClick={handleDownload}
              >
                <Icon
                  name={rendering ? 'spinner' : 'download'}
                  size={20}
                  className={rendering ? spinnerClassName : undefined}
                />
                {rendering
                  ? 'Gerando imagem…'
                  : `Baixar JPG · ${EXPORT_WIDTH} × ${EXPORT_HEIGHT}`}
              </Button>
              {!form.canExport && (
                <span className={styles.muted}>{text.missing}</span>
              )}
              {exportError && (
                <span role="alert" className={styles.warning}>
                  <Icon name="alert" />
                  Não foi possível gerar a imagem. Tente de novo ou troque a
                  foto.
                </span>
              )}
            </div>
            <Button variant="ghost" onClick={form.clear}>
              Limpar campos
            </Button>
            <p className={styles.note}>
              <Icon name="lock" size={16} />A imagem é gerada no seu navegador.
              Os campos ficam salvos neste aparelho para a próxima vez.
            </p>
          </div>
        </aside>
      </div>

      {downloadedFile && (
        <Toast message="Thumbnail baixada" detail={downloadedFile} />
      )}
    </main>
  )
}
