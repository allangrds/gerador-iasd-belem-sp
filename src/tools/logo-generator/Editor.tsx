import { useEffect, useMemo, useState } from 'react'
import type { Font } from 'opentype.js'
import { Link } from 'react-router'
import { Button } from '../../components/Button'
import { TextField } from '../../components/Field'
import { Toast } from '../../components/Toast'
import { buildFileName, buildLogo, loadLogoFont, PALETTE } from './logo'
import type { LogoModel } from './logo'
import { downloadLogo } from './export'
import styles from './Editor.module.css'

export function LogoEditor() {
  const [name, setName] = useState('Belém')
  const [model, setModel] = useState<LogoModel>('lateral')
  const [color, setColor] = useState(PALETTE[0])
  const [background, setBackground] = useState('light')
  const [font, setFont] = useState<Font | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [fontError, setFontError] = useState(false)
  const [exportError, setExportError] = useState(false)
  const [rendering, setRendering] = useState(false)
  const [downloaded, setDownloaded] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    loadLogoFont()
      .then((loaded) => {
        if (active) setFont(loaded)
      })
      .catch(() => {
        if (active) setFontError(true)
      })
    return () => {
      active = false
    }
  }, [attempt])

  useEffect(() => {
    if (!downloaded) return
    const timeout = window.setTimeout(() => setDownloaded(null), 4000)
    return () => window.clearTimeout(timeout)
  }, [downloaded])

  const art = useMemo(
    () => (font ? buildLogo({ name, model, color: color.hex }, font) : null),
    [name, model, color, font]
  )
  const preview = useMemo(
    () =>
      art
        ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(art.svg)}`
        : undefined,
    [art]
  )

  async function download(format: 'png' | 'svg') {
    if (!art) return
    setRendering(true)
    setExportError(false)
    const fileName = buildFileName(name, model, color.name, format)
    try {
      await downloadLogo(art, format, fileName)
      setDownloaded(fileName)
    } catch {
      setExportError(true)
    } finally {
      setRendering(false)
    }
  }

  return (
    <main className={styles.page}>
      <nav aria-label="Você está em" className={styles.breadcrumb}>
        <Link to="/">Ferramentas</Link>
        <span aria-hidden="true">/</span>
        <span>Gerador de logotipo</span>
      </nav>
      <h1>Gerador de logotipo</h1>
      <p>
        Escolha o modelo, informe o nome da igreja e baixe o logotipo pronto
        para usar.
      </p>
      <div className={styles.workspace}>
        <section aria-label="Pré-visualização" className={styles.preview}>
          <div className={styles.previewHead}>
            <span>Pré-visualização ao vivo</span>
            <fieldset className={styles.background}>
              <legend>Fundo da prévia</legend>
              {[
                ['light', 'Claro'],
                ['dark', 'Escuro'],
              ].map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="background"
                    value={value}
                    checked={background === value}
                    onChange={() => setBackground(value)}
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          </div>
          <div
            className={`${styles.stage} ${background === 'dark' ? styles.dark : ''}`}
          >
            {preview ? (
              <img
                src={preview}
                alt={`Logotipo da Igreja Adventista do Sétimo Dia${name.trim() ? ` — ${name.trim()}` : ''}`}
              />
            ) : (
              <p role="status">
                {fontError ? 'Prévia indisponível' : 'Carregando logotipo…'}
              </p>
            )}
          </div>
          <p className={styles.hint}>
            O fundo serve apenas para visualizar. Os arquivos são transparentes.
          </p>
        </section>
        <aside aria-label="Dados do logotipo" className={styles.panel}>
          <fieldset className={styles.models}>
            <legend>Modelo</legend>
            {(
              [
                ['lateral', 'Lateral'],
                ['centered', 'Centralizado'],
              ] as const
            ).map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="model"
                  value={value}
                  checked={model === value}
                  onChange={() => setModel(value)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <TextField
            label="Nome da igreja"
            value={name}
            onChange={(event) => setName(event.target.value)}
            hint="Deixe vazio para baixar sem o identificador. Na arte, o nome aparece em maiúsculas."
            autoComplete="off"
          />
          <fieldset className={styles.colors}>
            <legend>Cor do logotipo · {color.name}</legend>
            <div className={styles.swatches}>
              {PALETTE.map((item) => (
                <label
                  key={item.hex}
                  className={styles.swatch}
                  style={{ backgroundColor: item.hex }}
                  title={item.name}
                >
                  <input
                    aria-label={item.name}
                    type="radio"
                    name="color"
                    checked={color.hex === item.hex}
                    onChange={() => setColor(item)}
                  />
                </label>
              ))}
            </div>
          </fieldset>
          <p className={styles.hint}>
            Use uma única cor sólida em todo o conjunto. Preserve o símbolo, o
            nome da denominação e as proporções da marca.
          </p>
          <a
            href="https://logo.adventistas.org/"
            target="_blank"
            rel="noreferrer"
          >
            Consultar o gerador oficial
          </a>
          {fontError && (
            <div role="alert">
              <p>Não foi possível carregar a fonte do logotipo.</p>
              <Button
                variant="secondary"
                onClick={() => {
                  setFontError(false)
                  setAttempt((value) => value + 1)
                }}
              >
                Tentar novamente
              </Button>
            </div>
          )}
          <div className={styles.downloadBar}>
            <div className={styles.buttons}>
              <Button
                disabled={!art || rendering}
                onClick={() => download('png')}
              >
                Baixar PNG
              </Button>
              <Button
                variant="secondary"
                disabled={!art || rendering}
                onClick={() => download('svg')}
              >
                Baixar SVG
              </Button>
            </div>
            <span className={styles.hint} role="status">
              {rendering
                ? 'Gerando arquivo…'
                : 'PNG · 2.200 px de largura / SVG · vetor'}
            </span>
            {exportError && (
              <p role="alert">
                Não foi possível gerar o arquivo. Tente baixar novamente.
              </p>
            )}
          </div>
          <p className={styles.hint}>
            Tudo é gerado neste navegador. Os campos começam com os valores
            iniciais a cada abertura.
          </p>
        </aside>
      </div>
      {downloaded && <Toast message="Logotipo baixado" detail={downloaded} />}
    </main>
  )
}
