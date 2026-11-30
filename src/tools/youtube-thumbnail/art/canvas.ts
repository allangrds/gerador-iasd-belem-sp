import {
  baselineFor,
  fillSpaced,
  measureSpaced,
  wrapLines,
} from '../../../lib/canvasText'

export const ART_WIDTH = 1280
export const ART_HEIGHT = 720

// Sizes are written in % of the image width (cqw in the design canvas).
export function w(percent: number) {
  return (ART_WIDTH * percent) / 100
}

export function h(percent: number) {
  return (ART_HEIGHT * percent) / 100
}

export const COLORS = {
  black: '#000000',
  ink: '#141210',
  window: '#24211c',
  gold: '#c6b98c',
  olive: '#7b735a',
  plus: '#5f5944',
  paper: '#f6f2e9',
  paperSoft: '#e9e3d3',
  muted: '#bdb49a',
  white: '#ffffff',
}

export type ThumbData = {
  title: string
  preacher: string
  weekTheme: string
  day: string
  eventType: string
  photo?: string | null
  photoPositionY: number
}

export type Art = {
  // Images the art needs, loaded before drawing; a missing one comes as null.
  images: (data: ThumbData) => (string | null | undefined)[]
  draw: (
    ctx: CanvasRenderingContext2D,
    data: ThumbData,
    images: (HTMLImageElement | null)[]
  ) => void
  // What the image says, for screen readers.
  label: (data: ThumbData) => string
}

export function artFont(weight: 400 | 700, size: number) {
  return `${weight} ${size}px GillSans, "Gill Sans", "Gill Sans MT", Cabin, sans-serif`
}

export function upper(text: string) {
  return text.trim().toLocaleUpperCase('pt-BR')
}

export function joinLabel(parts: string[]) {
  return parts.filter((part) => part.trim()).join('. ')
}

type Box = { x: number; y: number; width: number; height: number }

// object-fit: cover; object-position: 50% <positionY>%, clipped to the box.
export function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  box: Box,
  positionY: number
) {
  const scale = Math.max(
    box.width / image.naturalWidth,
    box.height / image.naturalHeight
  )
  const width = image.naturalWidth * scale
  const height = image.naturalHeight * scale

  ctx.save()
  ctx.beginPath()
  ctx.rect(box.x, box.y, box.width, box.height)
  ctx.clip()
  ctx.drawImage(
    image,
    box.x + (box.width - width) / 2,
    box.y + ((box.height - height) * positionY) / 100,
    width,
    height
  )
  ctx.restore()
}

// A left-to-right gradient over a box; stops are [offset 0–1, color].
export function drawFade(
  ctx: CanvasRenderingContext2D,
  box: Box,
  stops: [number, string][]
) {
  const fade = ctx.createLinearGradient(box.x, 0, box.x + box.width, 0)
  stops.forEach(([offset, color]) => fade.addColorStop(offset, color))
  ctx.fillStyle = fade
  ctx.fillRect(box.x, box.y, box.width, box.height)
}

// The grid of "+" that stands in for the image when there is none.
export function drawPlusGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  columns: number,
  rows: number
) {
  const size = w(3.4)
  const thickness = w(0.4)
  const step = { x: w(7.4), y: w(6.2) }

  ctx.fillStyle = COLORS.plus

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const left = x + column * step.x
      const top = y + row * step.y

      ctx.fillRect(left, top + (size - thickness) / 2, size, thickness)
      ctx.fillRect(left + (size - thickness) / 2, top, thickness, size)
    }
  }
}

export function plusGridSize(columns: number, rows: number) {
  return {
    width: (columns - 1) * w(7.4) + w(3.4),
    height: (rows - 1) * w(6.2) + w(3.4),
  }
}

// Chevrons drawn in a 60 × 50 box, like the ">>" of the church's art.
export const CHEVRONS = {
  outline: [
    'M0 6 L30 25 L0 44',
    'M0 16 L14 25 L0 34',
    'M34 4 L60 25 L34 46 V36 L48 25 L34 14 Z',
  ],
  double: ['M0 6 L30 25 L0 44', 'M26 6 L56 25 L26 44'],
}

export function drawChevrons(
  ctx: CanvasRenderingContext2D,
  paths: string[],
  x: number,
  y: number,
  width: number,
  color: string
) {
  const scale = width / 60

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.strokeStyle = color
  ctx.lineWidth = 1.5
  ctx.stroke(new Path2D(paths.join(' ')))
  ctx.restore()
}

export type TextBlock = {
  lines: string[]
  font: string
  lineHeight: number
  spacing: number
  height: number
  width: number
}

// Wraps uppercase text in one font, ready to be placed.
export function textBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  {
    weight = 400,
    size,
    lineHeight = 1.2,
    spacing = 0,
    maxWidth = ART_WIDTH,
    fit = false,
  }: {
    weight?: 400 | 700
    size: number
    lineHeight?: number
    spacing?: number
    maxWidth?: number
    // Shrinks the font until the longest word fits, instead of breaking it.
    fit?: boolean
  }
): TextBlock {
  if (fit) {
    ctx.font = artFont(weight, size)
    const widest = Math.max(
      0,
      ...upper(text)
        .split(/\s+/)
        .map((word) => measureSpaced(ctx, word, size * spacing))
    )

    // A little slack: text width doesn't scale exactly with the font size.
    if (widest > maxWidth) {
      size *= (maxWidth / widest) * 0.98
    }
  }

  const font = artFont(weight, size)
  const letterSpacing = size * spacing

  ctx.font = font
  const lines = text.trim()
    ? wrapLines(ctx, upper(text), maxWidth, letterSpacing)
    : []

  return {
    lines,
    font,
    lineHeight: size * lineHeight,
    spacing: letterSpacing,
    height: lines.length * size * lineHeight,
    width: Math.max(
      0,
      ...lines.map((line) => measureSpaced(ctx, line, letterSpacing))
    ),
  }
}

export function fillBlock(
  ctx: CanvasRenderingContext2D,
  block: TextBlock,
  x: number,
  top: number,
  color: string
) {
  ctx.font = block.font
  ctx.fillStyle = color
  block.lines.forEach((line, index) => {
    const lineTop = top + index * block.lineHeight
    fillSpaced(
      ctx,
      line,
      x,
      baselineFor(ctx, lineTop, block.lineHeight),
      block.spacing
    )
  })
}
