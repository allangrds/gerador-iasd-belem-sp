import { render, screen } from '@testing-library/react'
import { offerings } from './Offerings'

describe('offerings defaults', () => {
  it('starts with the church PIX email and beneficiary', () => {
    const data = offerings.defaults()

    expect(data.keyType).toBe('E-mail')
    expect(data.pixKey).toBe('belem.apl@adventistas.org')
    expect(data.beneficiary).toBe('ASSOCIAÇÃO PAULISTA LESTE - IGREJAS')

    render(<offerings.Preview data={data} />)
    expect(screen.getByText('belem.apl@adventistas.org')).toBeInTheDocument()
    expect(
      screen.getByText('ASSOCIAÇÃO PAULISTA LESTE - IGREJAS')
    ).toBeInTheDocument()
  })
})
