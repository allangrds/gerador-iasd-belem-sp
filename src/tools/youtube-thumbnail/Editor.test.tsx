import { writeDraft } from '../../lib/storage'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { ThumbnailEditor } from './Editor'
import { countTitleLines } from './exportImage'
import { PHOTO_URL_ERROR } from './useThumbnailForm'

vi.mock('./exportImage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./exportImage')>()),
  countTitleLines: vi.fn().mockResolvedValue(0),
}))

async function renderEditor() {
  const result = render(
    <MemoryRouter>
      <ThumbnailEditor />
    </MemoryRouter>
  )
  await screen.findByRole('heading', { level: 1 })
  return result
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.mocked(countTitleLines).mockResolvedValue(0)
})

describe('ThumbnailEditor', () => {
  it('updates the art while typing', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.type(
      screen.getByLabelText('Título da mensagem'),
      'Defendendo os indefensáveis'
    )
    await user.type(screen.getByLabelText('Nome do pregador'), 'Pr. Mark')

    expect(
      screen.getAllByText('Defendendo os indefensáveis').length
    ).toBeGreaterThan(0)
    expect(screen.getAllByText('Pr. Mark').length).toBeGreaterThan(0)
  })

  it('only enables the download once title and preacher are filled', async () => {
    const user = userEvent.setup()
    await renderEditor()
    const download = screen.getByRole('button', { name: /Baixar JPG/ })

    expect(download).toBeDisabled()

    await user.type(screen.getByLabelText('Título da mensagem'), 'Graça')
    expect(download).toBeDisabled()

    await user.type(screen.getByLabelText('Nome do pregador'), 'Pr. Ana')
    expect(download).toBeEnabled()
  })

  it('restores the fields saved on this device', async () => {
    const user = userEvent.setup()
    const { unmount } = await renderEditor()

    await user.type(screen.getByLabelText('Título da mensagem'), 'Graça')
    unmount()
    await renderEditor()

    expect(screen.getByLabelText('Título da mensagem')).toHaveValue('Graça')
  })

  it('clears every field', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.type(screen.getByLabelText('Título da mensagem'), 'Graça')
    await user.click(screen.getByRole('button', { name: 'Limpar campos' }))

    expect(screen.getByLabelText('Título da mensagem')).toHaveValue('')
  })

  it('warns when the title takes more than two lines', async () => {
    vi.mocked(countTitleLines).mockResolvedValue(3)

    await renderEditor()

    expect(
      await screen.findByText(/O título ocupa 3 linhas/)
    ).toBeInTheDocument()
  })

  it('shows the prayer week fields when that type is chosen', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.click(screen.getByRole('radio', { name: 'Semana de Oração' }))

    expect(screen.getByLabelText('Tema da semana')).toBeInTheDocument()
    expect(screen.getByLabelText('Encontro')).toBeInTheDocument()
    expect(screen.getByLabelText('Título do dia')).toBeInTheDocument()
    expect(screen.getByLabelText('Nome do pregador')).toBeInTheDocument()
    expect(
      screen.queryByLabelText('Título da mensagem')
    ).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Com selo' })).toBeChecked()
  })

  it('only needs the theme and the title of the day to download a prayer week image', async () => {
    const user = userEvent.setup()
    await renderEditor()
    const download = screen.getByRole('button', { name: /Baixar JPG/ })

    await user.click(screen.getByRole('radio', { name: 'Semana de Oração' }))
    await user.type(screen.getByLabelText('Título do dia'), 'Graça')
    expect(download).toBeDisabled()

    await user.type(screen.getByLabelText('Tema da semana'), 'Esperança')
    expect(download).toBeEnabled()
  })

  it('shows the event fields when that type is chosen', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.click(screen.getByRole('radio', { name: 'Evento' }))

    expect(screen.getByLabelText('Tipo do evento')).toBeInTheDocument()
    expect(screen.getByLabelText('Nome do evento')).toBeInTheDocument()
    expect(
      screen.getByLabelText('Palestrante ou organização')
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('Tema da semana')).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Palestra' })).toBeChecked()
    expect(
      screen.getByRole('radio', { name: 'Palestrante em foco' })
    ).toBeInTheDocument()
  })

  it('only needs the type and the name to download an event image', async () => {
    const user = userEvent.setup()
    await renderEditor()
    const download = screen.getByRole('button', { name: /Baixar JPG/ })

    await user.click(screen.getByRole('radio', { name: 'Evento' }))
    await user.type(screen.getByLabelText('Nome do evento'), 'Feira de saúde')
    expect(download).toBeDisabled()

    await user.type(screen.getByLabelText('Tipo do evento'), 'Feira')
    expect(download).toBeEnabled()
  })

  it('restores the chosen type and layout', async () => {
    const user = userEvent.setup()
    const { unmount } = await renderEditor()

    await user.click(screen.getByRole('radio', { name: 'Semana de Oração' }))
    await user.click(screen.getByRole('radio', { name: 'Dividido' }))
    unmount()
    await renderEditor()

    expect(
      screen.getByRole('radio', { name: 'Semana de Oração' })
    ).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Dividido' })).toBeChecked()
  })

  it('explains what to do when the photo link cannot be loaded', async () => {
    vi.stubGlobal(
      'Image',
      class {
        onerror: (() => void) | null = null
        crossOrigin = ''
        set src(_value: string) {
          setTimeout(() => this.onerror?.())
        }
      }
    )
    const user = userEvent.setup()
    await renderEditor()

    await user.click(screen.getByRole('radio', { name: 'Colar link' }))
    await user.type(
      screen.getByLabelText('Link da imagem'),
      'https://example.com/pagina'
    )
    await user.click(screen.getByRole('button', { name: 'Carregar imagem' }))

    expect(await screen.findByText(PHOTO_URL_ERROR)).toBeInTheDocument()
    expect(screen.getByLabelText('Link da imagem')).toHaveAttribute(
      'aria-invalid',
      'true'
    )
  })
})

it('restores an uploaded photo with its fields', async () => {
  await writeDraft('youtube_thumbnail', {
    title: 'Saved sermon',
    photo: {
      src: 'data:image/png;base64,abc',
      name: 'Saved photo.png',
      detail: '10 KB',
    },
  })
  await renderEditor()
  expect(screen.getByLabelText('Título da mensagem')).toHaveValue(
    'Saved sermon'
  )
  expect(screen.getByText('Saved photo.png')).toBeInTheDocument()
})
