import { readDraft } from '../../lib/storage'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { ImageGeneratorEditor } from './Editor'
import { createArtwork } from './art'
vi.mock('./art', () => ({ createArtwork: vi.fn() }))
vi.mock('./export', () => ({ exportImages: vi.fn() }))

beforeEach(() => {
  vi.mocked(createArtwork).mockResolvedValue({
    pages: [[], []],
    paint: vi.fn(),
  })
})
it('shows every generated image and switches destinations and formats', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <ImageGeneratorEditor />
    </MemoryRouter>
  )
  await screen.findByRole('heading', { level: 1 })
  expect(screen.getByLabelText('Destino')).toHaveValue('whatsapp')
  await screen.findByText('Imagem 2 de 2')
  await user.selectOptions(screen.getByLabelText('Formato'), 'square')
  await waitFor(() =>
    expect(createArtwork).toHaveBeenLastCalledWith(
      expect.any(Array),
      1080,
      expect.any(String)
    )
  )
  await user.selectOptions(screen.getByLabelText('Destino'), 'instagram')
  expect(screen.getByLabelText('Destino')).toHaveValue('instagram')
})
it('adds, reorders, edits and removes notices, saving the draft', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <ImageGeneratorEditor />
    </MemoryRouter>
  )
  await screen.findByRole('heading', { level: 1 })
  await user.click(screen.getByRole('button', { name: 'Adicionar aviso' }))
  const fields = screen.getAllByRole('group', { name: /Aviso/ })
  const name = within(fields[fields.length - 1]).getByLabelText(
    'Nome do evento'
  )
  await user.type(name, 'Evento novo{enter}Segunda linha')
  await user.click(
    within(fields[fields.length - 1]).getByRole('button', {
      name: /Mover aviso .* para cima/,
    })
  )
  expect(screen.getAllByLabelText('Nome do evento').at(-2)).toHaveValue(
    'Evento novo\nSegunda linha'
  )
  await user.click(screen.getByRole('button', { name: 'Remover aviso 2' }))
  expect(screen.getAllByRole('group', { name: /Aviso/ })).toHaveLength(
    fields.length - 1
  )
  await waitFor(async () =>
    expect(JSON.stringify(await readDraft('image-generator'))).toContain(
      'Evento novo'
    )
  )
})
it('shows layout failures and disables downloads', async () => {
  vi.mocked(createArtwork).mockRejectedValue(
    new Error('Aviso 1: reduza o texto')
  )
  render(
    <MemoryRouter>
      <ImageGeneratorEditor />
    </MemoryRouter>
  )
  await screen.findByRole('heading', { level: 1 })
  expect(await screen.findByRole('alert')).toHaveTextContent('Aviso 1')
  expect(
    screen.getByRole('button', { name: 'Baixar todas em ZIP' })
  ).toBeDisabled()
})

it('selects month and year separately within the seven-year range', async () => {
  const user = userEvent.setup()
  const year = new Date().getFullYear()
  localStorage.setItem(
    'gerador_imagem_igreja_image-generator',
    JSON.stringify({ month: `${year}-12` })
  )
  render(
    <MemoryRouter>
      <ImageGeneratorEditor />
    </MemoryRouter>
  )
  await screen.findByRole('heading', { level: 1 })
  const monthField = screen.getByRole('combobox', { name: 'Mês' })
  const yearField = screen.getByRole('combobox', { name: 'Ano' })
  expect(within(monthField).getAllByRole('option')).toHaveLength(12)
  expect(
    within(monthField).getByRole('option', { name: 'janeiro/01' })
  ).toHaveValue('01')
  expect(monthField).toHaveValue('12')
  expect(
    within(yearField)
      .getAllByRole('option')
      .map((option) => option.textContent)
  ).toEqual(Array.from({ length: 7 }, (_, i) => String(year - 3 + i)))
  await user.selectOptions(monthField, '01')
  await user.selectOptions(yearField, String(year + 3))
  await waitFor(() =>
    expect(createArtwork).toHaveBeenLastCalledWith(
      expect.any(Array),
      1350,
      `${year + 3}-01`
    )
  )
  await waitFor(async () =>
    expect(JSON.stringify(await readDraft('image-generator'))).toContain(
      `${year + 3}-01`
    )
  )
})

it('edits dates in day/month/year format and reports invalid dates', async () => {
  const user = userEvent.setup()
  localStorage.setItem(
    'gerador_imagem_igreja_image-generator',
    JSON.stringify({
      notices: [{ id: 'test', date: '2026-12-05', time: '', name: 'Culto' }],
    })
  )
  render(
    <MemoryRouter>
      <ImageGeneratorEditor />
    </MemoryRouter>
  )
  await screen.findByRole('heading', { level: 1 })
  const date = screen.getByLabelText('Data')
  expect(date).toHaveValue('05/12/2026')
  expect(date).toHaveAttribute('placeholder', 'dd/mm/aaaa')
  await user.clear(date)
  await user.type(date, '06/12/2026')
  expect(date).toHaveValue('06/12/2026')
  await waitFor(() =>
    expect(createArtwork).toHaveBeenLastCalledWith(
      expect.arrayContaining([expect.objectContaining({ date: '06/12/2026' })]),
      1350,
      expect.any(String)
    )
  )
  await user.clear(date)
  await user.type(date, '31/02/2026')
  expect(date).toHaveAttribute('aria-invalid', 'true')
  expect(
    screen.getByRole('button', { name: 'Baixar todas em ZIP' })
  ).toBeDisabled()
})
