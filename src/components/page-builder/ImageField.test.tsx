import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ImageField } from './ImageField'
import { readImageUrl } from '../../lib/image'

vi.mock('../../lib/image', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../lib/image')>()),
  readImageUrl: vi.fn(),
}))

const photo = {
  src: 'data:image/png;base64,AA',
  name: 'culto.jpg',
  detail: '120 KB',
}

describe('ImageField', () => {
  it('offers a file picker when there is no image', () => {
    render(<ImageField label="Foto de fundo" value={null} onChange={vi.fn()} />)

    expect(
      screen.getByRole('group', { name: 'Foto de fundo' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Escolher imagem/ })
    ).toBeInTheDocument()
  })

  it('shows the chosen image and removes it', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <ImageField label="Foto de fundo" value={photo} onChange={onChange} />
    )

    expect(screen.getByText('culto.jpg')).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: 'Remover Foto de fundo' })
    )

    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('loads the image from a pasted link', async () => {
    vi.mocked(readImageUrl).mockResolvedValue(photo)
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <ImageField label="Foto de fundo" value={null} onChange={onChange} />
    )

    await user.click(screen.getByRole('radio', { name: 'Colar link' }))
    await user.type(
      screen.getByLabelText('Link da imagem'),
      'https://example.com/culto.jpg'
    )
    await user.click(screen.getByRole('button', { name: 'Carregar imagem' }))

    expect(readImageUrl).toHaveBeenCalledWith('https://example.com/culto.jpg')
    expect(onChange).toHaveBeenCalledWith(photo)
  })

  it('explains what to do when the link cannot be loaded', async () => {
    vi.mocked(readImageUrl).mockRejectedValue(new Error('cors'))
    const user = userEvent.setup()
    render(<ImageField label="Foto de fundo" value={null} onChange={vi.fn()} />)

    await user.click(screen.getByRole('radio', { name: 'Colar link' }))
    await user.type(
      screen.getByLabelText('Link da imagem'),
      'https://example.com/pagina'
    )
    await user.click(screen.getByRole('button', { name: 'Carregar imagem' }))

    expect(
      await screen.findByText(/Não foi possível carregar a imagem deste link/)
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Link da imagem')).toHaveAttribute(
      'aria-invalid',
      'true'
    )
  })
})
