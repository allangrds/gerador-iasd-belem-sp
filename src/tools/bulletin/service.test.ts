import { SERVICE_DAYS, serviceTag, upcomingDates } from './service'

describe('upcomingDates', () => {
  it('lists only the chosen weekday, starting today when it matches', () => {
    // 2026-12-05 is a Saturday.
    const from = new Date(2026, 11, 5)

    expect(upcomingDates('sabado', from, 3)).toEqual([
      '2026-12-05',
      '2026-12-12',
      '2026-12-19',
    ])
    expect(upcomingDates('domingo', from, 2)).toEqual([
      '2026-12-06',
      '2026-12-13',
    ])
    expect(upcomingDates('quarta', from, 2)).toEqual([
      '2026-12-09',
      '2026-12-16',
    ])
  })

  it('crosses into the next year', () => {
    expect(upcomingDates('quarta', new Date(2026, 11, 28), 2)).toEqual([
      '2026-12-30',
      '2027-01-06',
    ])
  })

  it('lists twelve dates by default', () => {
    expect(upcomingDates('sabado', new Date(2026, 11, 5))).toHaveLength(12)
  })
})

describe('service days', () => {
  it('starts at 9h30 on Saturday, 19h on Sunday and 20h on Wednesday', () => {
    expect(SERVICE_DAYS.sabado).toMatchObject({ hour: '9', minute: '30' })
    expect(SERVICE_DAYS.domingo).toMatchObject({ hour: '19', minute: '' })
    expect(SERVICE_DAYS.quarta).toMatchObject({ hour: '20', minute: '' })
  })

  it('names the service by its day', () => {
    expect(serviceTag('sabado')).toBe('Culto de sábado')
    expect(serviceTag('domingo')).toBe('Culto de domingo')
    expect(serviceTag('quarta')).toBe('Culto de quarta')
  })
})
