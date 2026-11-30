import background from '../../../assets/thumbnail-background.png'
import {
  ART_HEIGHT,
  ART_WIDTH,
  CHEVRONS,
  COLORS,
  drawChevrons,
  drawCover,
  drawFade,
  drawPlusGrid,
  fillBlock,
  h,
  joinLabel,
  plusGridSize,
  textBlock,
  w,
} from './canvas'
import type { Art, ThumbData } from './canvas'
import { drawSermonFrame } from './sermonFrame'

const label = (data: ThumbData) =>
  joinLabel([data.eventType, data.title, data.preacher])

// Dark background with the photo on the right; without one, a grid of crosses.
function drawPhotoSide(
  ctx: CanvasRenderingContext2D,
  photo: HTMLImageElement | null,
  positionY: number,
  left: number,
  fade: [number, string][]
) {
  const box = { x: left, y: 0, width: ART_WIDTH - left, height: ART_HEIGHT }

  ctx.fillStyle = COLORS.ink
  ctx.fillRect(0, 0, ART_WIDTH, ART_HEIGHT)

  if (photo) {
    drawCover(ctx, photo, box, positionY)
    // Starts a little before the photo so its clipped edge never shows as a seam.
    drawFade(ctx, { ...box, x: box.x - 2, width: box.width + 2 }, fade)
  } else {
    const grid = plusGridSize(4, 3)
    drawPlusGrid(
      ctx,
      box.x + (box.width - grid.width) / 2,
      (ART_HEIGHT - grid.height) / 2,
      4,
      3
    )
  }
}

// Type with a rule, the event name and who presents it, centered on the height.
export const eventTalkArt: Art = {
  images: (data) => [data.photo],
  draw(ctx, data, [photo]) {
    const left = w(5.5)
    const maxWidth = ART_WIDTH * 0.645
    const gap = w(2.6)

    drawPhotoSide(ctx, photo, data.photoPositionY, ART_WIDTH * 0.48, [
      [0, COLORS.ink],
      [0.3, 'rgba(20, 18, 16, 0.75)'],
      [1, 'rgba(20, 18, 16, 0.2)'],
    ])

    const type = textBlock(ctx, data.eventType, {
      size: w(2),
      lineHeight: 1,
      spacing: 0.32,
      maxWidth,
    })
    const title = textBlock(ctx, data.title, {
      weight: 700,
      size: w(7.6),
      lineHeight: 0.95,
      maxWidth,
      fit: true,
    })
    const speaker = textBlock(ctx, data.preacher, {
      size: w(2.6),
      spacing: 0.12,
      maxWidth,
    })
    const blocks = [type, title, speaker].filter((block) => block.lines.length)
    const height =
      blocks.reduce((sum, block) => sum + block.height, 0) +
      gap * (blocks.length - 1)
    let y = (ART_HEIGHT - height) / 2

    if (type.lines.length) {
      fillBlock(ctx, type, left, y, COLORS.gold)
      const rule = { gap: w(1.6), width: w(10), height: w(0.2) }
      ctx.fillStyle = COLORS.gold
      ctx.fillRect(
        left + type.width + rule.gap,
        y + (type.lineHeight - rule.height) / 2,
        rule.width,
        rule.height
      )
      y += type.height + gap
    }

    fillBlock(ctx, title, left, y, COLORS.paper)
    y += title.height + gap
    fillBlock(ctx, speaker, left, y, COLORS.muted)
  },
  label,
}

// The sermon art: type over the name, the speaker or organization in the gold band.
export const eventBandArt: Art = {
  images: (data) => [data.photo, background],
  draw(ctx, data, [photo, backgroundImage]) {
    drawSermonFrame(ctx, photo, backgroundImage, data.photoPositionY, {
      kicker: data.eventType,
      title: data.title,
      band: data.preacher,
    })
  },
  label,
}

// Big photo of the person on the right; type, event name and "com <person>" on the left.
export const eventSpeakerArt: Art = {
  images: (data) => [data.photo],
  draw(ctx, data, [photo]) {
    const left = w(5.5)
    const maxWidth = w(42)
    const gap = w(2)

    drawPhotoSide(ctx, photo, data.photoPositionY, ART_WIDTH / 2, [
      [0, COLORS.ink],
      [0.28, 'rgba(20, 18, 16, 0)'],
      [1, 'rgba(20, 18, 16, 0)'],
    ])
    drawChevrons(ctx, CHEVRONS.outline, w(46), h(8), w(6), COLORS.paper)

    const type = textBlock(ctx, data.eventType, {
      size: w(2),
      lineHeight: 1,
      spacing: 0.32,
      maxWidth,
    })
    const title = textBlock(ctx, data.title, {
      weight: 700,
      size: w(6.4),
      lineHeight: 0.95,
      maxWidth,
      fit: true,
    })
    const preposition = textBlock(ctx, 'com', {
      size: w(2),
      lineHeight: 1,
      spacing: 0.16,
    })
    const person = textBlock(ctx, data.preacher, {
      weight: 700,
      size: w(4.4),
      lineHeight: 1,
      maxWidth,
      fit: true,
    })
    const rule = { width: w(8), height: w(0.35), gap: w(3) }
    const hasPerson = person.lines.length > 0
    const height =
      (type.lines.length ? type.height + gap : 0) +
      title.height +
      (hasPerson
        ? rule.gap * 2 +
          rule.height +
          preposition.height +
          w(0.6) +
          person.height
        : 0)
    let y = (ART_HEIGHT - height) / 2

    if (type.lines.length) {
      fillBlock(ctx, type, left, y, COLORS.gold)
      y += type.height + gap
    }

    fillBlock(ctx, title, left, y, COLORS.paper)
    y += title.height

    if (hasPerson) {
      y += rule.gap
      ctx.fillStyle = COLORS.olive
      ctx.fillRect(left, y, rule.width, rule.height)
      y += rule.height + rule.gap
      fillBlock(ctx, preposition, left, y, COLORS.muted)
      y += preposition.height + w(0.6)
      fillBlock(ctx, person, left, y, COLORS.gold)
    }
  },
  label,
}
