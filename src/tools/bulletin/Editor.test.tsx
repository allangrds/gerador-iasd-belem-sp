import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { BulletinEditor } from './Editor'
import { renderBulletinPdf } from './exportPdf'

vi.mock('./exportPdf', () => ({
  renderBulletinPdf: vi.fn().mockResolvedValue(new Blob(['%PDF'])),
}))

async function renderEditor() {
  const result = render(
    <MemoryRouter>
      <BulletinEditor />
    </MemoryRouter>
  )
  await screen.findByRole('heading', { level: 1, name: 'Boletim em PDF' })
  return result
}

function pageNames() {
  const list = screen.getByRole('list', { name: 'Páginas do boletim' })

  return within(list)
    .getAllByRole('button', { name: /^Editar página/ })
    .map((button) => button.getAttribute('aria-label'))
}

beforeAll(() => {
  URL.createObjectURL = vi.fn(() => 'blob:boletim')
  URL.revokeObjectURL = vi.fn()
})

describe('BulletinEditor', () => {
  it('starts with the cover, calendar, photos, WhatsApp and closing pages', async () => {
    await renderEditor()

    expect(pageNames()).toEqual([
      'Editar página 1: Capa',
      'Editar página 2: Calendário',
      'Editar página 3: Fotos',
      'Editar página 4: Grupo do WhatsApp',
      'Editar página 5: Página final',
    ])
  })

  it('adds the chosen model at the end and opens it for editing', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.click(screen.getByRole('button', { name: /^Comunicado/ }))
    await user.click(
      screen.getByRole('button', { name: 'Adicionar “Comunicado”' })
    )

    expect(pageNames()[5]).toBe('Editar página 6: Comunicado')
    expect(
      screen.getByRole('heading', { name: 'Comunicado', level: 2 })
    ).toBeInTheDocument()
  })

  it('shows a bigger preview of a model before adding it', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.click(
      screen.getByRole('button', { name: 'Ver preview: Calendário' })
    )
    const dialog = screen.getByRole('dialog', { name: 'Calendário' })
    expect(within(dialog).getByText('Cantata de Natal')).toBeInTheDocument()

    await user.click(
      within(dialog).getByRole('button', { name: 'Adicionar “Calendário”' })
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(pageNames()[5]).toBe('Editar página 6: Calendário')
  })

  it('closes the preview with Escape', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.click(screen.getByRole('button', { name: 'Ver preview: Capa' }))
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('moves and removes pages', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.click(screen.getByRole('button', { name: 'Subir página 2' }))
    expect(pageNames()).toEqual([
      'Editar página 1: Calendário',
      'Editar página 2: Capa',
      'Editar página 3: Fotos',
      'Editar página 4: Grupo do WhatsApp',
      'Editar página 5: Página final',
    ])

    await user.click(screen.getByRole('button', { name: 'Remover página 1' }))
    expect(pageNames()).toEqual([
      'Editar página 1: Capa',
      'Editar página 2: Fotos',
      'Editar página 3: Grupo do WhatsApp',
      'Editar página 4: Página final',
    ])
  })

  it('updates the preview while typing', async () => {
    const user = userEvent.setup()
    await renderEditor()

    const title = screen.getByLabelText('Título')
    await user.clear(title)
    await user.type(title, 'Boletim de dezembro')

    expect(screen.getAllByText('Boletim de dezembro').length).toBeGreaterThan(0)
  })

  it('restores the complete timeline and independent page data', async () => {
    const user = userEvent.setup()
    const { unmount } = await renderEditor()
    await user.clear(screen.getByLabelText('Título'))
    await user.type(screen.getByLabelText('Título'), 'Minha capa')
    await user.click(screen.getByRole('button', { name: /^Comunicado/ }))
    await user.click(
      screen.getByRole('button', { name: 'Adicionar “Comunicado”' })
    )
    await user.clear(screen.getByLabelText('Título'))
    await user.type(screen.getByLabelText('Título'), 'Meu aviso')
    await user.click(screen.getByRole('button', { name: 'Subir página 6' }))
    unmount()
    await renderEditor()
    expect(pageNames()[4]).toBe('Editar página 5: Comunicado')
    expect(screen.getByLabelText('Título')).toHaveValue('Meu aviso')
  })

  it('downloads the PDF with the pages in order', async () => {
    const user = userEvent.setup()
    await renderEditor()

    await user.click(screen.getByRole('button', { name: /Baixar PDF/ }))

    expect(renderBulletinPdf).toHaveBeenCalledWith([
      expect.objectContaining({ type: 'cover' }),
      expect.objectContaining({ type: 'calendar' }),
      expect.objectContaining({ type: 'photos' }),
      expect.objectContaining({ type: 'whatsapp' }),
      expect.objectContaining({ type: 'closing' }),
    ])
    expect(await screen.findByText('PDF baixado')).toBeInTheDocument()
  })
})
