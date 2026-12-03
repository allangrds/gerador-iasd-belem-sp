import { brazilianDate, isoDate } from './date'

it('displays existing saved ISO dates in Brazilian format', () => {
  expect(brazilianDate('2026-12-05')).toBe('05/12/2026')
  expect(brazilianDate('05/12/2026')).toBe('05/12/2026')
  expect(brazilianDate('')).toBe('')
})
it('converts only complete valid Brazilian dates for the artwork', () => {
  expect(isoDate('05/12/2026')).toBe('2026-12-05')
  expect(isoDate('2026-12-05')).toBe('2026-12-05')
  for (const value of ['31/02/2026', '29/02/2025', '05/12', '', '00/12/2026'])
    expect(isoDate(value)).toBe('')
  expect(isoDate('29/02/2024')).toBe('2024-02-29')
})
