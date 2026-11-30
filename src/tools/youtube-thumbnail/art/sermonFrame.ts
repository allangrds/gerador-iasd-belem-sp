import { baselineFor, ellipsize } from '../../../lib/canvasText'
import {
  ART_HEIGHT,
  ART_WIDTH,
  COLORS,
  artFont,
  drawCover,
  fillBlock,
  textBlock,
  upper,
} from './canvas'

// Same geometry as the sermon thumbnail (ThumbnailArt.module.css), in px of 1280 × 720.
const PHOTO_WINDOW = { x: 108, y: 0, width: 1172, height: 559 }
const TEXT_LEFT = 50
const TITLE = {
  size: 102.4,
  lineHeight: 100,
  bottom: ART_HEIGHT - 120,
  maxChars: 15,
}
const KICKER = { size: 29.4, spacing: 0.22, gap: 18 }
const BAND = {
  size: 48,
  lineHeight: 72,
  bottom: ART_HEIGHT - 17,
  maxWidth: ART_WIDTH * 0.54,
}

type SermonText = { kicker: string; title: string; band: string }

// The sermon art: photo in its window, the church background over it, a title with
// a gold kicker above, and a line of text in the gold band.
export function drawSermonFrame(
  ctx: CanvasRenderingContext2D,
  photo: HTMLImageElement | null,
  background: HTMLImageElement | null,
  positionY: number,
  { kicker, title, band }: SermonText
) {
  ctx.fillStyle = COLORS.black
  ctx.fillRect(0, 0, ART_WIDTH, ART_HEIGHT)
  ctx.fillStyle = COLORS.window
  ctx.fillRect(
    PHOTO_WINDOW.x,
    PHOTO_WINDOW.y,
    PHOTO_WINDOW.width,
    PHOTO_WINDOW.height
  )

  if (photo) {
    drawCover(ctx, photo, PHOTO_WINDOW, positionY)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    ctx.fillRect(
      PHOTO_WINDOW.x,
      PHOTO_WINDOW.y,
      PHOTO_WINDOW.width,
      PHOTO_WINDOW.height
    )
  }

  if (background) {
    ctx.drawImage(background, 0, 0, ART_WIDTH, ART_HEIGHT)
  }

  ctx.font = artFont(700, TITLE.size)
  const titleBlock = textBlock(ctx, title, {
    weight: 700,
    size: TITLE.size,
    lineHeight: TITLE.lineHeight / TITLE.size,
    maxWidth: ctx.measureText('0').width * TITLE.maxChars,
    fit: true,
  })
  const titleTop = TITLE.bottom - titleBlock.height
  fillBlock(ctx, titleBlock, TEXT_LEFT, titleTop, COLORS.white)

  const kickerBlock = textBlock(ctx, kicker, {
    size: KICKER.size,
    spacing: KICKER.spacing,
    maxWidth: ART_WIDTH - TEXT_LEFT * 2,
  })
  fillBlock(
    ctx,
    kickerBlock,
    TEXT_LEFT,
    titleTop - KICKER.gap - kickerBlock.height,
    COLORS.gold
  )

  ctx.font = artFont(400, BAND.size)
  ctx.fillStyle = COLORS.black
  ctx.fillText(
    ellipsize(ctx, upper(band), BAND.maxWidth),
    TEXT_LEFT,
    baselineFor(ctx, BAND.bottom - BAND.lineHeight, BAND.lineHeight)
  )
}
