import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { weekday } from '../../../lib/format'
import { closing } from './Closing'
import { cover } from './Cover'
import { event } from './Event'
import { service } from './Service'

const photo = { src: 'data:image/png;base64,', name: 'foto.png', detail: '' }

describe('cover', () => {
  it('shows the church logo in the middle when there is no photo', () => {
    render(<cover.Preview data={cover.defaults()} />)

    expect(
      screen.getByRole('img', {
        name: 'Igreja Adventista do Sétimo Dia – Belém',
      })
    ).toBeInTheDocument()
  })

  it('leaves the photo free of the logo', () => {
    render(<cover.Preview data={{ ...cover.defaults(), image: photo }} />)

    expect(
      screen.queryByRole('img', {
        name: 'Igreja Adventista do Sétimo Dia – Belém',
      })
    ).not.toBeInTheDocument()
  })

  it('does not write the church name above the title', () => {
    render(<cover.Preview data={cover.defaults()} />)

    expect(
      screen.queryByText('Igreja Adventista do Belém SP')
    ).not.toBeInTheDocument()
  })
})

function Harness({
  model,
  patch = {},
}: {
  model: typeof cover
  patch?: object
}) {
  const [data, setData] = useState({ ...model.defaults(), ...patch })

  return (
    <>
      <model.Form
        data={data}
        onChange={(next) => setData((current) => ({ ...current, ...next }))}
      />
      <model.Preview data={data} />
    </>
  )
}

describe('cover subtitle', () => {
  it('starts in month and year mode with the current month', () => {
    const data = cover.defaults() as { subtitleMode: string; subtitle: string }

    expect(data.subtitleMode).toBe('month')
    expect(data.subtitle).toBe('')
  })

  it('shows the chosen month and year on the sheet', async () => {
    render(<Harness model={cover} patch={{ subtitleYear: '2026' }} />)

    await userEvent.selectOptions(screen.getByLabelText('Mês'), 'Janeiro')
    await userEvent.selectOptions(screen.getByLabelText('Ano'), '2027')

    expect(
      screen.getByText('Janeiro · 2027', { selector: 'p' })
    ).toBeInTheDocument()
  })

  it('switches to free text', async () => {
    render(<Harness model={cover} />)

    await userEvent.click(screen.getByRole('radio', { name: 'Texto livre' }))
    await userEvent.type(screen.getByLabelText('Subtítulo'), 'Edição especial')

    expect(
      screen.getByText('Edição especial', { selector: 'p' })
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('Mês')).not.toBeInTheDocument()
  })
})

describe('event time', () => {
  it('shows the start and the end on the sheet', () => {
    render(
      <event.Preview
        data={{
          ...event.defaults(),
          date: '2026-12-05',
          startHour: '19',
          startMinute: '30',
          endHour: '21',
          endMinute: '',
        }}
      />
    )

    expect(screen.getByText(/19h30 às 21h/)).toBeInTheDocument()
  })

  it('shows the start and end dates, and warns when the end comes first', async () => {
    render(<Harness model={event} patch={{ date: '2026-12-05' }} />)

    const end = screen.getByLabelText('Data de término')
    await userEvent.type(end, '2026-12-07')

    expect(
      screen.getByText(/Sábado, 5 de dezembro a Segunda-feira, 7 de dezembro/)
    ).toBeInTheDocument()

    await userEvent.clear(end)
    await userEvent.type(end, '2026-12-01')

    expect(
      screen.getByText('O fim deve ser no mesmo dia ou depois do início')
    ).toBeInTheDocument()
    expect(end).toHaveAttribute('aria-invalid', 'true')
  })

  it('asks for the start date when only the end date is chosen', async () => {
    render(<Harness model={event} />)

    await userEvent.type(screen.getByLabelText('Data de término'), '2026-12-07')

    expect(screen.getByText('Informe a data de início')).toBeInTheDocument()
  })

  it('starts at 9h and ends at 17h', () => {
    expect(event.defaults()).toMatchObject({
      startHour: '9',
      endHour: '17',
    })
  })

  it('warns when the end is not after the start and hides the time', async () => {
    render(<Harness model={event} patch={{ date: '2026-12-05' }} />)

    const endHour = screen.getByLabelText('Hora de término')
    await userEvent.clear(endHour)
    await userEvent.type(endHour, '8')

    expect(
      screen.getByText('O término deve ser depois do início')
    ).toBeInTheDocument()
    expect(endHour).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByText(/9h às/)).not.toBeInTheDocument()

    await userEvent.clear(endHour)

    expect(
      screen.queryByText('O término deve ser depois do início')
    ).not.toBeInTheDocument()
  })

  it('asks for the start hour when only the minute is typed', async () => {
    render(<Harness model={event} />)

    await userEvent.clear(screen.getByLabelText('Hora de início'))
    await userEvent.type(screen.getByLabelText('Minuto de início'), '30')

    expect(screen.getByText('Informe a hora de início')).toBeInTheDocument()
  })
})

describe('event link', () => {
  it('shows no button nor button text choice without a link', () => {
    render(<Harness model={event} />)

    expect(screen.queryByText('Inscreva-se')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('radiogroup', { name: 'Texto do botão' })
    ).not.toBeInTheDocument()
  })

  it('shows the chosen button text once there is a link', async () => {
    render(<Harness model={event} />)

    await userEvent.type(
      screen.getByLabelText('Link (opcional)'),
      'https://iasdbelem.org/retiro'
    )

    expect(
      screen.getByText('Inscreva-se', { selector: 'span' })
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('radio', { name: 'Saiba mais' }))

    expect(
      screen.getByText('Saiba mais', { selector: 'span' })
    ).toBeInTheDocument()
  })

  it('warns about an invalid link and hides the button', async () => {
    render(<Harness model={event} />)

    const link = screen.getByLabelText('Link (opcional)')
    await userEvent.type(link, 'iasdbelem.org')

    expect(
      screen.getByText('Use um link completo, começando com https://')
    ).toBeInTheDocument()
    expect(link).toHaveAttribute('aria-invalid', 'true')
    expect(
      screen.queryByText('Inscreva-se', { selector: 'span' })
    ).not.toBeInTheDocument()
  })
})

describe('service', () => {
  it('shows the day, the message, the preacher, the date and the time', () => {
    render(
      <service.Preview
        data={{
          ...service.defaults(),
          date: '2026-12-05',
          message: 'A fé que vence',
          preacher: 'Pr. João Silva',
        }}
      />
    )

    expect(screen.getByText('Culto de sábado')).toBeInTheDocument()
    expect(screen.getByText('A fé que vence')).toBeInTheDocument()
    expect(screen.getByText('Pr. João Silva')).toBeInTheDocument()
    expect(screen.getByText('Sábado, 5 de dezembro · 9h30')).toBeInTheDocument()
  })

  it('starts on the next Saturday at 9h30', () => {
    const data = service.defaults() as { date: string }

    expect(data).toMatchObject({ day: 'sabado', hour: '9', minute: '30' })
    expect(weekday(data.date)).toBe('Sábado')
  })

  it('offers only dates of the chosen day', async () => {
    render(<Harness model={service} />)

    const dates = within(screen.getByLabelText('Data')).getAllByRole('option')
    expect(dates.length).toBeGreaterThan(1)
    dates.forEach((option) => expect(option).toHaveTextContent(/^Sábado, /))

    await userEvent.click(screen.getByRole('radio', { name: 'Quarta' }))

    within(screen.getByLabelText('Data'))
      .getAllByRole('option')
      .forEach((option) => expect(option).toHaveTextContent(/^Quarta-feira, /))
  })

  it('moves the date and the time when the day changes', async () => {
    render(<Harness model={service} />)

    await userEvent.click(screen.getByRole('radio', { name: 'Domingo' }))

    expect(screen.getByText('Culto de domingo')).toBeInTheDocument()
    expect(screen.getByText(/^Domingo, .* · 19h$/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('radio', { name: 'Quarta' }))

    expect(screen.getByText('Culto de quarta')).toBeInTheDocument()
    expect(screen.getByText(/^Quarta-feira, .* · 20h$/)).toBeInTheDocument()
  })

  it('keeps a past date in the list instead of dropping it', () => {
    render(<Harness model={service} patch={{ date: '2020-01-04' }} />)

    expect(screen.getByLabelText('Data')).toHaveValue('2020-01-04')
  })
})

describe('closing', () => {
  it('writes the name of each filled social network below its icon', () => {
    render(<closing.Preview data={closing.defaults()} />)

    expect(screen.getByText('Instagram')).toBeInTheDocument()
    expect(screen.getByText('YouTube')).toBeInTheDocument()
    expect(screen.queryByText('Facebook')).not.toBeInTheDocument()
    expect(screen.queryByText('Site')).not.toBeInTheDocument()
  })

  it('links to the church Instagram and YouTube by default', () => {
    expect(closing.defaults()).toMatchObject({
      instagram: 'https://www.instagram.com/adventistas_belemsp/',
      youtube: 'https://www.youtube.com/@iasdbelemsp',
    })
  })

  it('shows only the logo, the social icons and the address', () => {
    const data = closing.defaults()
    render(<closing.Preview data={data} />)

    expect(
      screen.getByRole('img', {
        name: 'Igreja Adventista do Sétimo Dia – Belém',
      })
    ).toBeInTheDocument()
    expect(screen.getByText('Instagram')).toBeInTheDocument()
    expect(screen.getByText('YouTube')).toBeInTheDocument()
    expect(screen.getByText(/Rua Martim Affonso, 152/)).toBeInTheDocument()
    expect(screen.queryByText('Feliz sábado!')).not.toBeInTheDocument()
  })
})
