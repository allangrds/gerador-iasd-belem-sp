import {
  coverSubtitle,
  dayAndMonth,
  eventTime,
  formatTime,
  joinParts,
  longDate,
  monthName,
  monthAndYear,
  sortByDate,
  titleSize,
  validateEventTime,
  weekday,
  yearOptions,
} from './format'

describe('dates', () => {
  it('writes the full date in Portuguese', () => {
    expect(longDate('2026-11-21')).toBe('Sábado, 21 de novembro')
    expect(longDate('2026-12-02')).toBe('Quarta-feira, 2 de dezembro')
  })

  it('splits the day and the short month for the calendar', () => {
    expect(dayAndMonth('2026-12-06')).toEqual({ day: '06', month: 'DEZ' })
  })

  it('names the weekday', () => {
    expect(weekday('2026-12-06')).toBe('Domingo')
  })

  it('names the month', () => {
    expect(monthName(new Date(2026, 11, 1))).toBe('Dezembro')
  })

  it('names the month and year for the cover', () => {
    expect(monthAndYear(new Date(2026, 10, 13))).toBe('Novembro · 2026')
  })

  it('returns nothing for an empty date', () => {
    expect(longDate('')).toBe('')
    expect(weekday('')).toBe('')
    expect(dayAndMonth('')).toEqual({ day: '', month: '' })
  })
})

describe('joinParts', () => {
  it('skips empty parts', () => {
    expect(joinParts(['Sábado', '', '9h'])).toBe('Sábado · 9h')
  })
})

describe('sortByDate', () => {
  it('orders by date and leaves undated items at the end', () => {
    const items = [
      { date: '2026-12-06', name: 'b' },
      { date: '', name: 'c' },
      { date: '2026-11-21', name: 'a' },
    ]

    expect(sortByDate(items).map((item) => item.name)).toEqual(['a', 'b', 'c'])
  })
})

describe('titleSize', () => {
  it('keeps the size when every word fits the line', () => {
    expect(titleSize('Próximos eventos', 11)).toBe(11)
  })

  it('shrinks the size until the longest word fits the line', () => {
    expect(titleSize('Boletim informativo', 14)).toBeCloseTo(
      84 / (11 * 0.82),
      2
    )
  })
})

describe('formatTime', () => {
  it('writes hours and minutes the Brazilian way', () => {
    expect(formatTime('19', '30')).toBe('19h30')
    expect(formatTime('9', '5')).toBe('9h05')
  })

  it('shows only the hour when there are no minutes', () => {
    expect(formatTime('19', '')).toBe('19h')
    expect(formatTime('19', '0')).toBe('19h')
  })

  it('returns nothing without an hour', () => {
    expect(formatTime('', '30')).toBe('')
  })
})

describe('coverSubtitle', () => {
  const base = {
    subtitle: 'Edição especial',
    subtitleMode: 'text' as const,
    subtitleMonth: 'Dezembro',
    subtitleYear: '2026',
  }

  it('uses the free text in text mode', () => {
    expect(coverSubtitle(base)).toBe('Edição especial')
  })

  it('joins month and year in month mode', () => {
    expect(coverSubtitle({ ...base, subtitleMode: 'month' })).toBe(
      'Dezembro · 2026'
    )
  })
})

describe('yearOptions', () => {
  it('goes from one year back to two years ahead', () => {
    expect(yearOptions(new Date(2026, 10, 30))).toEqual([
      '2025',
      '2026',
      '2027',
      '2028',
    ])
  })
})

describe('eventTime', () => {
  const time = {
    startHour: '19',
    startMinute: '30',
    endHour: '',
    endMinute: '',
  }

  it('shows only the start when there is no end', () => {
    expect(eventTime(time)).toBe('19h30')
  })

  it('shows the range when there is an end', () => {
    expect(eventTime({ ...time, endHour: '21', endMinute: '' })).toBe(
      '19h30 às 21h'
    )
    expect(eventTime({ ...time, startMinute: '', endHour: '21' })).toBe(
      '19h às 21h'
    )
  })

  it('shows nothing without a start hour', () => {
    expect(eventTime({ ...time, startHour: '' })).toBe('')
  })

  it('shows nothing when the time is invalid', () => {
    expect(eventTime({ ...time, endHour: '18' })).toBe('')
  })
})

describe('validateEventTime', () => {
  const time = { startHour: '9', startMinute: '', endHour: '', endMinute: '' }

  it('accepts a start alone, a range and an empty time', () => {
    expect(validateEventTime(time)).toEqual({})
    expect(validateEventTime({ ...time, endHour: '17' })).toEqual({})
    expect(validateEventTime({ ...time, startHour: '', endHour: '' })).toEqual(
      {}
    )
  })

  it('asks for the start hour when only the minute was typed', () => {
    expect(
      validateEventTime({ ...time, startHour: '', startMinute: '30' })
    ).toEqual({ start: 'Informe a hora de início' })
  })

  it('asks for the end hour when only the end minute was typed', () => {
    expect(validateEventTime({ ...time, endMinute: '30' })).toEqual({
      end: 'Informe a hora de término',
    })
  })

  it('requires the end to be after the start', () => {
    const message = { end: 'O término deve ser depois do início' }

    expect(validateEventTime({ ...time, endHour: '9' })).toEqual(message)
    expect(validateEventTime({ ...time, endHour: '8' })).toEqual(message)
    expect(
      validateEventTime({ ...time, endHour: '9', endMinute: '30' })
    ).toEqual({})
  })

  it('rejects hours and minutes out of range', () => {
    expect(validateEventTime({ ...time, startHour: '24' })).toEqual({
      start: 'Hora de 0 a 23 e minuto de 0 a 59',
    })
    expect(validateEventTime({ ...time, startMinute: '60' })).toEqual({
      start: 'Hora de 0 a 23 e minuto de 0 a 59',
    })
  })
})
