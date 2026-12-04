import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { CHURCH_LOGO_ALT } from '../lib/church'
import { Header } from './Header'

describe('Header', () => {
  it('shows only the church logo in the brand link', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    )

    const brand = screen.getByRole('link', { name: CHURCH_LOGO_ALT })
    expect(brand).toHaveAttribute('href', '/')
    expect(brand).toContainElement(screen.getByRole('img', { name: CHURCH_LOGO_ALT }))
    expect(screen.queryByText('Gerador para IASD Belém')).not.toBeInTheDocument()
    expect(screen.queryByText('Igreja Adventista do Belém SP')).not.toBeInTheDocument()
  })
})
