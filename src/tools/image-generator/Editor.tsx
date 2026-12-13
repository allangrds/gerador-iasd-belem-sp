import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '../../components/Button'
import { SelectField, TextAreaField } from '../../components/Field'
import { usePersistentDraft } from '../../lib/usePersistentDraft'
import { DraftStatus } from '../../components/DraftStatus'
import { createArtwork, type Artwork } from './art'
import { exportImages } from './export'
import { isoDate } from './date'
import { DateField, TimeField, validTime } from './DateTimeFields'
import { FORMATS, type Notice } from './layout'
import styles from './Editor.module.css'

const KEY = 'image-generator'
function defaults() {
  const now = new Date()
  return {
    destination: 'whatsapp',
    format: 'portrait',
    month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
    notices: [{ id: 'first', date: '', time: '', name: '' }] as Notice[],
  }
}
function Preview({ art, index }: { art: Artwork; index: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const paint = () =>
      art.paint(
        canvas,
        index,
        Math.min(
          1080,
          Math.round((canvas.clientWidth || 400) * window.devicePixelRatio)
        )
      )
    paint()
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(paint) : null
    observer?.observe(canvas)
    return () => observer?.disconnect()
  }, [art, index])
  return (
    <canvas ref={ref} role="img" aria-label={`Prévia da imagem ${index + 1}`} />
  )
}
export function ImageGeneratorEditor() {
  const draft = usePersistentDraft(KEY, defaults())
  const { value: form, setValue: setForm } = draft
  const [result, setResult] = useState<{
    art?: Artwork
    error?: string
    form: typeof form
  }>()
  const [busy, setBusy] = useState(false)
  const [downloadMessage, setDownloadMessage] = useState('')
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 7 }, (_, index) =>
    String(currentYear - 3 + index)
  )
  const months = Array.from({ length: 12 }, (_, index) => ({
    value: String(index + 1).padStart(2, '0'),
    label: `${new Date(2000, index, 1).toLocaleDateString('pt-BR', { month: 'long' })}/${String(index + 1).padStart(2, '0')}`,
  }))
  const [selectedYear, selectedMonth] = form.month.split('-')
  const height =
    FORMATS.find((format) => format.value === form.format)?.height ?? 1350
  const current = result?.form === form
  const invalidDates = form.notices.some(
    (notice) => notice.date && !isoDate(notice.date)
  )
  const invalidTimes = form.notices.some((notice) => !validTime(notice.time))
  const art = current && !invalidDates && !invalidTimes ? result.art : undefined
  useEffect(() => {
    let active = true
    createArtwork(form.notices, height, form.month)
      .then((art) => {
        if (active) setResult({ art, form })
      })
      .catch((error) => {
        if (active)
          setResult({
            error:
              error instanceof Error
                ? error.message
                : 'Não foi possível gerar a arte.',
            form,
          })
      })
    return () => {
      active = false
    }
  }, [form, height])
  const patch = (id: string, values: Partial<Notice>) =>
    setForm({
      ...form,
      notices: form.notices.map((n) => (n.id === id ? { ...n, ...values } : n)),
    })
  const move = (index: number, direction: number) => {
    const notices = [...form.notices]
    ;[notices[index], notices[index + direction]] = [
      notices[index + direction],
      notices[index],
    ]
    setForm({ ...form, notices })
  }
  const download = async (index?: number) => {
    if (!art) return
    setBusy(true)
    setDownloadMessage('')
    try {
      await exportImages(art, form.destination, form.month, index)
      setDownloadMessage('Download pronto.')
    } catch {
      setDownloadMessage('Não foi possível baixar. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }
  if (!draft.ready) return <DraftStatus draft={draft} />
  return (
    <main className={styles.page}>
      <Link to="/#ferramentas">Ferramentas</Link>
      <h1>Gerador de imagens</h1>
      <DraftStatus draft={draft} />
      <p>
        Modelo Avisos · Edite os eventos e veja todas as imagens antes de
        baixar.
      </p>
      <div className={styles.workspace}>
        <section className={styles.editor} aria-label="Configurar imagem">
          <h2>Seus avisos</h2>
          <SelectField
            label="Destino"
            value={form.destination}
            options={[
              { value: 'whatsapp', label: 'WhatsApp' },
              { value: 'instagram', label: 'Instagram' },
            ]}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
          />
          <SelectField
            label="Formato"
            value={form.format}
            options={FORMATS.map((f) => ({
              value: f.value,
              label:
                f.value === 'vertical'
                  ? `${form.destination === 'whatsapp' ? 'Status' : 'Stories'} · 1080 × 1920`
                  : f.label,
            }))}
            onChange={(e) => setForm({ ...form, format: e.target.value })}
          />
          <div className={styles.row}>
            <SelectField
              label="Mês"
              value={selectedMonth}
              options={months}
              onChange={(e) =>
                setForm({ ...form, month: `${selectedYear}-${e.target.value}` })
              }
            />
            <SelectField
              label="Ano"
              value={selectedYear}
              options={years}
              onChange={(e) =>
                setForm({
                  ...form,
                  month: `${e.target.value}-${selectedMonth}`,
                })
              }
            />
          </div>
          {form.notices.map((notice, index) => (
            <fieldset key={notice.id} className={styles.notice}>
              <legend>Aviso {index + 1}</legend>
              <div className={styles.row}>
                <DateField
                  value={notice.date}
                  onChange={(date) => patch(notice.id, { date })}
                />
                <TimeField
                  value={notice.time}
                  onChange={(time) => patch(notice.id, { time })}
                />
              </div>
              <TextAreaField
                label="Nome do evento"
                value={notice.name}
                rows={3}
                hint="O texto quebra em linhas automaticamente. Você também pode usar Enter."
                onChange={(e) => patch(notice.id, { name: e.target.value })}
              />
              <div className={styles.row}>
                <Button
                  variant="ghost"
                  disabled={index === 0}
                  aria-label={`Mover aviso ${index + 1} para cima`}
                  onClick={() => move(index, -1)}
                >
                  Subir
                </Button>
                <Button
                  variant="ghost"
                  disabled={index === form.notices.length - 1}
                  aria-label={`Mover aviso ${index + 1} para baixo`}
                  onClick={() => move(index, 1)}
                >
                  Descer
                </Button>
                <Button
                  variant="ghost"
                  onClick={() =>
                    setForm({
                      ...form,
                      notices: form.notices.filter((n) => n.id !== notice.id),
                    })
                  }
                >
                  Remover aviso {index + 1}
                </Button>
              </div>
            </fieldset>
          ))}
          <Button
            variant="secondary"
            onClick={() =>
              setForm({
                ...form,
                notices: [
                  ...form.notices,
                  { id: crypto.randomUUID(), date: '', time: '', name: '' },
                ],
              })
            }
          >
            Adicionar aviso
          </Button>
        </section>
        <section
          className={styles.previews}
          aria-label="Prévia das imagens"
          aria-busy={!current}
        >
          <h2>Prévia</h2>
          <p>1080 × {height} · JPG</p>
          <p role="status">
            {!current
              ? 'Atualizando prévia…'
              : art
                ? `${art.pages.length} ${art.pages.length === 1 ? 'imagem gerada' : 'imagens geradas'}. Os avisos continuam automaticamente na próxima imagem.`
                : ''}
          </p>
          {current && result.error && <p role="alert">{result.error}</p>}
          {art?.pages.map((_, index) => (
            <figure key={index} className={styles.figure}>
              <figcaption>
                Imagem {index + 1} de {art.pages.length}
              </figcaption>
              <Preview art={art} index={index} />
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => download(index)}
              >
                Baixar imagem {index + 1} em JPG
              </Button>
            </figure>
          ))}
          <div className={styles.download}>
            <Button disabled={!art || busy} onClick={() => download()}>
              {busy ? 'Gerando arquivos…' : 'Baixar todas em ZIP'}
            </Button>
            <p role="status">{downloadMessage}</p>
          </div>
        </section>
      </div>
    </main>
  )
}
