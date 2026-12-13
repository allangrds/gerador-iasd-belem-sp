import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { LogoEditor } from './Editor'
import { loadLogoFont } from './logo'
import { downloadLogo } from './export'

vi.mock('./logo', async (original) => ({
  ...(await original<typeof import('./logo')>()),
  loadLogoFont: vi.fn(),
  buildLogo: vi.fn(({ name, color }) => ({
    svg: `<svg xmlns="http://www.w3.org/2000/svg"><path fill="${color}" /></svg>`,
    width: 100,
    height: name ? 100 : 80,
  })),
}))
vi.mock('./export', () => ({ downloadLogo: vi.fn() }))

function setup() {
  return render(
    <MemoryRouter>
      <LogoEditor />
    </MemoryRouter>
  )
}

beforeEach(() => {
  vi.mocked(loadLogoFont).mockResolvedValue(
    {} as Awaited<ReturnType<typeof loadLogoFont>>
  )
  vi.mocked(downloadLogo).mockResolvedValue(undefined)
})

it('starts with Belém and supports changing model, color and clearing the name', async () => {
  setup()
  const user = userEvent.setup()
  expect(screen.getByLabelText('Nome da igreja')).toHaveValue('Belém')
  await user.click(screen.getByLabelText('Centralizado'))
  await user.click(screen.getByLabelText('Branco'))
  await user.clear(screen.getByLabelText('Nome da igreja'))
  await user.click(screen.getByRole('button', { name: 'Baixar SVG' }))
  expect(downloadLogo).toHaveBeenCalledWith(
    expect.anything(),
    'svg',
    'igreja-adventista-logo-iasd-centralizado-branco.svg'
  )
  await user.click(screen.getByLabelText('Escuro'))
  expect(screen.getByLabelText('Escuro')).toBeChecked()
})

it('allows retrying when the font cannot load', async () => {
  vi.mocked(loadLogoFont).mockRejectedValueOnce(new Error('offline'))
  setup()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Não foi possível carregar'
  )
  expect(screen.getByRole('button', { name: 'Baixar PNG' })).toBeDisabled()
  await userEvent.click(
    screen.getByRole('button', { name: 'Tentar novamente' })
  )
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Baixar PNG' })).toBeEnabled()
  )
})

it('reports an export failure', async () => {
  vi.mocked(downloadLogo).mockRejectedValueOnce(new Error('canvas'))
  setup()
  const button = screen.getByRole('button', { name: 'Baixar PNG' })
  await waitFor(() => expect(button).toBeEnabled())
  await userEvent.click(button)
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Não foi possível gerar'
  )
})
