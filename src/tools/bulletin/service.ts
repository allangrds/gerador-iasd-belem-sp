import { formatTime, joinParts, longDate } from '../../lib/format'
import type { ServiceData, ServiceDay } from './types'

export const SERVICE_DAYS: Record<
  ServiceDay,
  { label: string; weekday: number; hour: string; minute: string }
> = {
  sabado: { label: 'Sábado', weekday: 6, hour: '9', minute: '30' },
  domingo: { label: 'Domingo', weekday: 0, hour: '19', minute: '' },
  quarta: { label: 'Quarta', weekday: 3, hour: '20', minute: '' },
}

export function serviceTag(day: ServiceDay) {
  return `Culto de ${SERVICE_DAYS[day].label.toLowerCase()}`
}

// "Sábado, 5 de dezembro · 9h30"
export function serviceWhen(data: ServiceData) {
  return joinParts([longDate(data.date), formatTime(data.hour, data.minute)])
}

const pad = (value: number) => String(value).padStart(2, '0')

// Next dates of the given weekday as YYYY-MM-DD, counting today when it matches.
export function upcomingDates(day: ServiceDay, from: Date, count = 12) {
  const offset = (SERVICE_DAYS[day].weekday - from.getDay() + 7) % 7

  return Array.from({ length: count }, (_, index) => {
    const date = new Date(
      from.getFullYear(),
      from.getMonth(),
      from.getDate() + offset + index * 7
    )

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  })
}
