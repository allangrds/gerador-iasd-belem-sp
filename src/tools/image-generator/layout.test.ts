import { fakeContext } from '../../test/fakeCanvas'
import { paginate, dateLine, type Notice } from './layout'

const notice: Notice = {
  id: '1',
  date: '2026-12-05',
  time: '09:30',
  name: 'Cantata de Natal',
}
const ctx = () => fakeContext().ctx

describe('notice layout', () => {
  it('formats local dates and hours without timezone shifts', () => {
    expect(dateLine(notice)).toBe('SÁBADO 05/12 ÀS 9H30')
    expect(dateLine({ ...notice, time: '18:00' })).toBe('SÁBADO 05/12 ÀS 18H')
  })
  it('preserves every notice in order across all formats', () => {
    const notices = Array.from({ length: 30 }, (_, i) => ({
      ...notice,
      id: String(i),
    }))
    for (const height of [1080, 1350, 1920]) {
      const pages = paginate(ctx(), notices, height)
      expect(pages.length).toBeGreaterThan(1)
      expect(pages.flat().map((row) => row.notice.id)).toEqual(
        notices.map((n) => n.id)
      )
      expect(
        pages.flat().every((row) => row.y + row.height <= height - 90)
      ).toBe(true)
    }
  })
  it('measures wrapped names and preserves explicit newlines', () => {
    const short = paginate(ctx(), [notice], 1350)[0][0]
    const long = paginate(
      ctx(),
      [
        {
          ...notice,
          name: 'Encerramento da semana de oração\nTodos estão convidados',
        },
      ],
      1350
    )[0][0]
    expect(long.height).toBeGreaterThan(short.height)
    expect(long.lines.length).toBeGreaterThan(1)
  })
  it('reports the specific notice that cannot fit by itself', () => {
    expect(() =>
      paginate(ctx(), [{ ...notice, name: 'oração '.repeat(500) }], 1080)
    ).toThrow('Aviso 1')
  })
  it('returns a header-only image for an empty list', () => {
    expect(paginate(ctx(), [], 1350)).toEqual([[]])
  })
})

it('leaves 45 pixels after event content before the next event', () => {
  const rows = paginate(ctx(), [notice, { ...notice, id: '2' }], 1350)[0]
  const contentHeight =
    rows[0].dateLines.length * 78 - 8 + rows[0].lines.length * 30
  expect(rows[1].y - rows[0].y - contentHeight).toBe(45)
})
