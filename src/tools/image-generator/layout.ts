import { isoDate } from './date'
import { wrapLines } from '../../lib/canvasText'

export type Notice = { id: string; date: string; time: string; name: string }
export type NoticeRow = {
  notice: Notice
  dateLines: string[]
  lines: string[]
  y: number
  height: number
}
export const FORMATS = [
  { value: 'portrait', height: 1350, label: 'Post retrato · 1080 × 1350' },
  { value: 'square', height: 1080, label: 'Post quadrado · 1080 × 1080' },
  { value: 'vertical', height: 1920, label: 'Vertical · 1080 × 1920' },
]
export const headingFont = (size: number) => `400 ${size}px Anton`
export const nameFont = '700 23px GillSans'

export function dateLine(notice: Notice) {
  const value = isoDate(notice.date)
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const weekday =
    value && !Number.isNaN(date.getTime())
      ? date
          .toLocaleDateString('pt-BR', { weekday: 'long' })
          .replace('-feira', '')
          .toLocaleUpperCase('pt-BR')
      : ''
  const [hour, minute] = notice.time.split(':')
  return [
    weekday,
    value
      ? `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`
      : '',
    hour ? `ÀS ${Number(hour)}H${minute === '00' ? '' : minute}` : '',
  ]
    .filter(Boolean)
    .join(' ')
}

export function paginate(
  ctx: CanvasRenderingContext2D,
  notices: Notice[],
  height: number
): NoticeRow[][] {
  const pages: NoticeRow[][] = [[]]
  let y = 445
  for (const [index, notice] of notices.entries()) {
    ctx.font = headingFont(62)
    const dateLines = wrapLines(ctx, dateLine(notice), 790)
    ctx.font = nameFont
    const lines = notice.name
      .split('\n')
      .flatMap((line) =>
        wrapLines(ctx, line.toLocaleUpperCase('pt-BR'), 720, 4)
      )
    const rowHeight =
      Math.max(80, dateLines.length * 78 - 8 + lines.length * 30) + 45
    if (rowHeight > height - 90 - 445) {
      throw new Error(
        `Aviso ${index + 1}: o texto não cabe em uma imagem. Reduza o nome do evento ou escolha um formato mais alto.`
      )
    }
    if (y + rowHeight > height - 90) {
      pages.push([])
      y = 445
    }
    pages[pages.length - 1].push({
      notice,
      dateLines,
      lines,
      y,
      height: rowHeight,
    })
    y += rowHeight
  }
  return pages
}
