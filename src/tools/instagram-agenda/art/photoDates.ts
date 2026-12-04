import { baselineFor, wrapLines } from '../../../lib/canvasText'
import {
  dayAndMonth,
  formatTime,
  joinParts,
  sortByDate,
  titleSize,
  weekday,
} from '../../../lib/format'
import type { PhotoDatesData } from '../types'
import {
  ART_HEIGHT,
  ART_WIDTH,
  COLORS,
  artFont,
  defineArt,
  fillBackground,
  roundedRect,
  upper,
  w,
} from './canvas'

const MARGIN = 60
const PHOTO_WIDTH = 265
const GAP = 35
const TEXT_WIDTH = ART_WIDTH - MARGIN * 2 - PHOTO_WIDTH - GAP
const PHOTO_TOP = 125
const PHOTO_HEIGHT = 510
const PHOTO_GAP = 30
const INFO_OFFSET = 110
const INFO_WIDTH = TEXT_WIDTH - INFO_OFFSET
const FONT = {
  day: w(5.8),
  month: w(2.5),
  name: w(4.8),
  when: w(3.3),
  description: w(3.3),
}
const LINE = {
  name: FONT.name * 1.15,
  when: FONT.when * 1.2,
  description: FONT.description * 1.2,
}

function photoX(side: PhotoDatesData['photoSide']) {
  return side === 'left' ? MARGIN : ART_WIDTH - MARGIN - PHOTO_WIDTH
}

function textX(side: PhotoDatesData['photoSide']) {
  return side === 'left' ? MARGIN + PHOTO_WIDTH + GAP : MARGIN
}

function drawPhotoSlot(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement | null,
  x: number,
  y: number,
  index: number
) {
  ctx.save()
  roundedRect(ctx, x, y, PHOTO_WIDTH, PHOTO_HEIGHT, 18)
  ctx.clip()
  ctx.fillStyle = COLORS.ink
  ctx.fillRect(x, y, PHOTO_WIDTH, PHOTO_HEIGHT)
  if (image) {
    const scale = Math.max(
      PHOTO_WIDTH / image.naturalWidth,
      PHOTO_HEIGHT / image.naturalHeight
    )
    const width = image.naturalWidth * scale
    const height = image.naturalHeight * scale
    ctx.drawImage(
      image,
      x + (PHOTO_WIDTH - width) / 2,
      y + (PHOTO_HEIGHT - height) / 2,
      width,
      height
    )
  } else {
    ctx.fillStyle = COLORS.gold
    ctx.font = artFont(700, 28)
    ctx.fillText(`FOTO ${index + 1}`, x + 35, y + PHOTO_HEIGHT / 2)
  }
  ctx.restore()
}

function eventLines(
  ctx: CanvasRenderingContext2D,
  event: PhotoDatesData['events'][number]
) {
  ctx.font = artFont(700, FONT.name)
  const name = wrapLines(ctx, upper(event.name), INFO_WIDTH)
  ctx.font = artFont(700, FONT.when)
  const when = wrapLines(
    ctx,
    joinParts([weekday(event.date), formatTime(event.hour, event.minute)]),
    INFO_WIDTH
  )
  ctx.font = artFont(400, FONT.description)
  const description = wrapLines(ctx, event.description, INFO_WIDTH)
  const height = Math.max(
    155,
    38 +
      name.length * LINE.name +
      when.length * LINE.when +
      description.length * LINE.description +
      24
  )
  return { name, when, description, height }
}

function layout(ctx: CanvasRenderingContext2D, data: PhotoDatesData) {
  const titleFont = Math.min(w(titleSize(data.title, 10, 64)), 84)
  ctx.font = artFont(700, titleFont)
  const title = wrapLines(ctx, upper(data.title), TEXT_WIDTH)
  let top = Math.max(320, 145 + title.length * titleFont + 38)
  const events = sortByDate(data.events).map((event) => {
    const lines = eventLines(ctx, event)
    const row = { event, lines, top }
    top += lines.height + 18
    return row
  })
  return { title, titleFont, events, fits: top - 18 <= ART_HEIGHT - 60 }
}

export function photoDatesFits(
  ctx: CanvasRenderingContext2D,
  data: PhotoDatesData
) {
  return layout(ctx, data).fits
}

function drawEvent(
  ctx: CanvasRenderingContext2D,
  row: ReturnType<typeof layout>['events'][number],
  x: number
) {
  const { event, lines, top } = row
  const { day, month } = dayAndMonth(event.date)
  ctx.fillStyle = COLORS.lineStrong
  ctx.fillRect(x, top, TEXT_WIDTH, 2)
  ctx.fillStyle = COLORS.goldDeep
  ctx.font = artFont(700, FONT.day)
  ctx.fillText(day, x, baselineFor(ctx, top + 22, FONT.day * 1.2))
  ctx.font = artFont(400, FONT.month)
  ctx.fillText(month, x + 4, baselineFor(ctx, top + 92, FONT.month * 1.2))

  const infoX = x + INFO_OFFSET
  let lineTop = top + 22
  const drawLines = (
    text: string[],
    font: string,
    color: string,
    lineHeight: number
  ) => {
    ctx.font = font
    ctx.fillStyle = color
    for (const line of text) {
      ctx.fillText(line, infoX, baselineFor(ctx, lineTop, lineHeight))
      lineTop += lineHeight
    }
    lineTop += 12
  }
  drawLines(lines.name, artFont(700, FONT.name), COLORS.ink, LINE.name)
  drawLines(lines.when, artFont(700, FONT.when), COLORS.goldDeep, LINE.when)
  drawLines(
    lines.description,
    artFont(400, FONT.description),
    COLORS.inkSoft,
    LINE.description
  )
}

export const photoDatesArt = defineArt<PhotoDatesData>({
  images: (data) => data.photos.map((photo) => photo?.src),
  draw(ctx, data, images) {
    fillBackground(ctx, COLORS.paper)
    const x = textX(data.photoSide)
    const px = photoX(data.photoSide)
    const measured = layout(ctx, data)
    ctx.fillStyle = COLORS.goldDeep
    ctx.font = artFont(700, w(3))
    ctx.fillText('AGENDA', x, baselineFor(ctx, 92, w(3) * 1.2))
    ctx.fillStyle = COLORS.ink
    ctx.font = artFont(700, measured.titleFont)
    measured.title.forEach((line, index) =>
      ctx.fillText(
        line,
        x,
        baselineFor(ctx, 145 + index * measured.titleFont, measured.titleFont)
      )
    )
    ctx.fillStyle = COLORS.gold
    ctx.fillRect(
      x,
      measured.events[0]?.top ? measured.events[0].top - 45 : 275,
      95,
      7
    )
    measured.events.forEach((row) => drawEvent(ctx, row, x))
    for (let index = 0; index < 2; index++) {
      drawPhotoSlot(
        ctx,
        images[index] ?? null,
        px,
        PHOTO_TOP + index * (PHOTO_HEIGHT + PHOTO_GAP),
        index
      )
    }
  },
  label: (data) =>
    [
      'Agenda com fotos',
      data.title,
      ...sortByDate(data.events).map((event) => event.name),
    ]
      .filter(Boolean)
      .join('. '),
})
