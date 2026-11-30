const WEEKDAYS = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]
const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

// Dates come from <input type="date"> as YYYY-MM-DD; read them as local days.
function parse(value: string) {
  const [year, month, day] = value.split('-').map(Number)

  return value ? new Date(year, month - 1, day) : null
}

export function weekday(value: string) {
  const date = parse(value)

  return date ? WEEKDAYS[date.getDay()] : ''
}

export function longDate(value: string) {
  const date = parse(value)

  return date
    ? `${WEEKDAYS[date.getDay()]}, ${date.getDate()} de ${MONTHS[date.getMonth()]}`
    : ''
}

export function dayAndMonth(value: string) {
  const date = parse(value)

  return date
    ? {
        day: String(date.getDate()).padStart(2, '0'),
        month: MONTHS[date.getMonth()].slice(0, 3).toUpperCase(),
      }
    : { day: '', month: '' }
}

export function monthName(date: Date) {
  const month = MONTHS[date.getMonth()]

  return `${month.charAt(0).toUpperCase()}${month.slice(1)}`
}

export const MONTH_NAMES = MONTHS.map(
  (month) => `${month.charAt(0).toUpperCase()}${month.slice(1)}`
)

// One year back to two ahead, so a bulletin can be made early or late.
export function yearOptions(now: Date) {
  const year = now.getFullYear()

  return [year - 1, year, year + 1, year + 2].map(String)
}

type SubtitleData = {
  subtitle: string
  subtitleMode: 'text' | 'month'
  subtitleMonth: string
  subtitleYear: string
}

export function coverSubtitle(data: SubtitleData) {
  return data.subtitleMode === 'text'
    ? data.subtitle
    : `${data.subtitleMonth} · ${data.subtitleYear}`
}

export function monthAndYear(date: Date) {
  return `${monthName(date)} · ${date.getFullYear()}`
}

// 19 and 30 become "19h30"; whole hours stay short, like "19h".
export function formatTime(hour: string, minute: string) {
  if (!hour) {
    return ''
  }

  return Number(minute) ? `${hour}h${minute.padStart(2, '0')}` : `${hour}h`
}

type EventDates = { date: string; endDate: string }

type EventTimeData = {
  startHour: string
  startMinute: string
  endHour: string
  endMinute: string
} & Partial<EventDates>

export function validateEventDates({ date, endDate }: EventDates) {
  const errors: { date?: string; endDate?: string } = {}

  if (endDate && !date) {
    errors.date = 'Informe a data de início'
  } else if (endDate && endDate < date) {
    errors.endDate = 'O fim deve ser no mesmo dia ou depois do início'
  }

  return errors
}

// "Sábado, 5 de dezembro", or "… a Segunda-feira, 7 de dezembro" for several days.
export function eventDate({ date, endDate }: EventDates) {
  const valid = !Object.keys(validateEventDates({ date, endDate })).length

  return valid && endDate && endDate !== date
    ? `${longDate(date)} a ${longDate(endDate)}`
    : longDate(date)
}

export function validateEventTime(time: EventTimeData) {
  const errors: { start?: string; end?: string } = {}
  const outOfRange = (hour: string, minute: string) =>
    Number(hour) > 23 || Number(minute) > 59

  if (!time.startHour && time.startMinute) {
    errors.start = 'Informe a hora de início'
  } else if (outOfRange(time.startHour, time.startMinute)) {
    errors.start = 'Hora de 0 a 23 e minuto de 0 a 59'
  }

  if (!time.endHour && time.endMinute) {
    errors.end = 'Informe a hora de término'
  } else if (outOfRange(time.endHour, time.endMinute)) {
    errors.end = 'Hora de 0 a 23 e minuto de 0 a 59'
  } else if (
    time.startHour &&
    time.endHour &&
    !errors.start &&
    !(time.endDate && time.endDate > (time.date ?? ''))
  ) {
    const start = Number(time.startHour) * 60 + Number(time.startMinute)
    const end = Number(time.endHour) * 60 + Number(time.endMinute)

    if (end <= start) {
      errors.end = 'O término deve ser depois do início'
    }
  }

  return errors
}

// "19h30" or "19h30 às 21h"; an invalid time shows nothing instead of a wrong one.
export function eventTime(time: EventTimeData) {
  if (Object.keys(validateEventTime(time)).length) {
    return ''
  }

  const start = formatTime(time.startHour, time.startMinute)
  const end = formatTime(time.endHour, time.endMinute)

  return start && end ? `${start} às ${end}` : start
}

export function validateLink(value: string) {
  const link = value.trim()

  if (!link) {
    return ''
  }

  if (!/^https?:\/\//i.test(link)) {
    return 'Use um link completo, começando com https://'
  }

  try {
    return new URL(link).hostname ? '' : 'Link inválido'
  } catch {
    return 'Link inválido'
  }
}

export function joinParts(parts: string[]) {
  return parts.filter(Boolean).join(' · ')
}

export function sortByDate<T extends { date: string }>(items: T[]) {
  return [...items].sort((a, b) => {
    if (!a.date || !b.date) {
      return Number(!a.date) - Number(!b.date)
    }

    return a.date.localeCompare(b.date)
  })
}

// Gill Sans Bold capitals are about 0.82 em wide on average. Titles shrink so that
// no single word runs past the text column (84% of the page between the margins).
const CAPITAL_WIDTH = 0.82

export function titleSize(text: string, size: number, column = 84) {
  const longest = Math.max(0, ...text.split(/\s+/).map((word) => word.length))

  return Math.min(size, column / (longest * CAPITAL_WIDTH))
}
