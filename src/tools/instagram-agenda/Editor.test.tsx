import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { fakeContext } from '../../test/fakeCanvas'
import { AgendaEditor } from './Editor'
import { renderAgendaZip } from './exportZip'

vi.mock('./exportZip', () => ({
  renderAgendaZip: vi.fn().mockResolvedValue(new Blob(['zip'])),
}))

async function renderEditor() {
  const result = render(
    <MemoryRouter>
      <AgendaEditor />
    </MemoryRouter>
  )
  await screen.findByRole('heading', { level: 1 })
  return result
}

function imageNames() {
  const list = screen.getByRole('list', { name: 'Imagens do carrossel' })

  return within(list)
    .getAllByRole('button', { name: /^Editar imagem/ })
    .map((button) => button.getAttribute('aria-label'))
}

beforeAll(() => {
  URL.createObjectURL = vi.fn(() => 'blob:agenda')
  URL.revokeObjectURL = vi.fn()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () => fakeContext().ctx
  )
})

describe('AgendaEditor', () => {
  it('starts with the cover, one dates image and the final image', async () => {
    await renderEditor()

    expect(imageNames()).toEqual([
      'Editar imagem 1: Capa',
      'Editar imagem 2: Datas',
      'Editar imagem 3: Final',
    ])
  })

  it('adds more dates images', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.click(screen.getByRole('button', { name: /^Datas Até 4/ }))
    await user.click(screen.getByRole('button', { name: 'Adicionar “Datas”' }))

    expect(imageNames()[3]).toBe('Editar imagem 4: Datas')
  })

  it('adds a dates image with photos and lets the user choose the photo side', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.click(screen.getByRole('button', { name: /^Datas com fotos/ }))
    await user.click(
      screen.getByRole('button', { name: 'Adicionar “Datas com fotos”' })
    )

    expect(imageNames()[3]).toBe('Editar imagem 4: Datas com fotos')
    await user.click(screen.getByRole('radio', { name: 'Esquerda' }))
    expect(screen.getByRole('radio', { name: 'Esquerda' })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    expect(screen.getByText('Foto 1')).toBeInTheDocument()
    expect(screen.getByText('Foto 2')).toBeInTheDocument()
    expect(
      screen.getByRole('textbox', { name: 'Descrição' })
    ).not.toHaveAttribute('maxLength')
  })

  it('blocks download when too many events do not fit the photo layout', async () => {
    const user = userEvent.setup()
    await renderEditor()
    await user.click(screen.getByRole('button', { name: /^Datas com fotos/ }))
    await user.click(
      screen.getByRole('button', { name: 'Adicionar “Datas com fotos”' })
    )

    for (let index = 0; index < 6; index++) {
      await user.click(screen.getByRole('button', { name: 'Adicionar evento' }))
    }

    expect(screen.getByRole('alert')).toHaveTextContent('O texto não cabe')
    expect(screen.getByRole('button', { name: 'Baixar .zip' })).toBeDisabled()
  })

  it('updates the art while typing the cover title', async () => {
    const user = userEvent.setup()
    await renderEditor()

    const title = screen.getByLabelText('Título')
    await user.clear(title)
    await user.type(title, 'Agenda de dezembro')

    expect(
      screen.getAllByRole('img', { name: /Agenda de dezembro/, hidden: true })
        .length
    ).toBeGreaterThan(0)
  })

  it('downloads the .zip with the images in order', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.click(screen.getByRole('button', { name: /Baixar \.zip/ }))

    expect(renderAgendaZip).toHaveBeenCalledWith([
      expect.objectContaining({ type: 'cover' }),
      expect.objectContaining({ type: 'dates' }),
      expect.objectContaining({ type: 'closing' }),
    ])
    expect(await screen.findByText('.zip baixado')).toBeInTheDocument()
  })
})
