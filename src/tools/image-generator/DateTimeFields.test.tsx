import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { DateField, TimeField } from './DateTimeFields'

function Fields() {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  return (
    <>
      <DateField value={date} onChange={setDate} />
      <TimeField value={time} onChange={setTime} />
    </>
  )
}
it('masks dates and selects from the integrated Portuguese calendar', async () => {
  const user = userEvent.setup()
  render(<Fields />)
  const date = screen.getByLabelText('Data')
  await user.type(date, '05122026')
  expect(date).toHaveValue('05/12/2026')
  await user.click(screen.getByRole('button', { name: 'Abrir calendário' }))
  expect(screen.getByText('dezembro 2026')).toBeInTheDocument()
  await user.click(
    screen.getByText('6', { selector: '.react-datepicker__day' })
  )
  expect(date).toHaveValue('06/12/2026')
  await waitFor(() =>
    expect(screen.queryByText('dezembro 2026')).not.toBeInTheDocument()
  )
  await user.clear(date)
  await user.paste('25/12/2026')
  expect(date).toHaveValue('25/12/2026')
  await user.clear(date)
  expect(date).toHaveValue('')
})
it('uses a masked 24-hour clock and validates the hour and minute', async () => {
  const user = userEvent.setup()
  render(<Fields />)
  const time = screen.getByLabelText('Horário')
  expect(time).toHaveAttribute('type', 'text')
  expect(time).toHaveAttribute('placeholder', 'HH:mm')
  await user.type(time, '1930')
  expect(time).toHaveValue('19:30')
  await user.clear(time)
  await user.type(time, '2561')
  expect(time).toHaveAttribute('aria-invalid', 'true')
  await user.clear(time)
  await user.type(time, '0000')
  expect(time).toHaveValue('00:00')
  expect(time).not.toHaveAttribute('aria-invalid')
})

it('opens saved dates and closes with Escape, restoring input focus', async () => {
  const user = userEvent.setup()
  render(<DateField value="2024-02-29" onChange={vi.fn()} />)
  await user.click(screen.getByRole('button', { name: 'Abrir calendário' }))
  expect(screen.getByText('fevereiro 2024')).toBeInTheDocument()
  await user.keyboard('{Escape}')
  await waitFor(() =>
    expect(screen.queryByText('fevereiro 2024')).not.toBeInTheDocument()
  )
  expect(screen.getByLabelText('Data')).toHaveFocus()
})

it('dismisses the calendar when clicking outside', async () => {
  const user = userEvent.setup()
  render(<Fields />)
  await user.click(screen.getByRole('button', { name: 'Abrir calendário' }))
  expect(
    screen.getByRole('dialog', { name: 'Escolher data' })
  ).toBeInTheDocument()
  await user.click(screen.getByLabelText('Horário'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('uses a centered portal on mobile with Portuguese navigation and keyboard selection', async () => {
  const original = window.matchMedia
  window.matchMedia = vi
    .fn()
    .mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })
  try {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<DateField value="2026-12-05" onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: 'Abrir calendário' }))
    expect(
      document.querySelector('.react-datepicker__portal')
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Mês anterior' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Próximo mês' })
    ).toBeInTheDocument()
    await user.click(
      screen.getByText('6', { selector: '.react-datepicker__day' })
    )
    expect(onChange).toHaveBeenCalledWith('06/12/2026')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  } finally {
    window.matchMedia = original
  }
})
