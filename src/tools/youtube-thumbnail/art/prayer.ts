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

const WEEK = 'Semana de Oração'

const label = (data: ThumbData) =>
  joinLabel([WEEK, data.weekTheme, data.day, data.title, data.preacher])

// "SEMANA DE ORAÇÃO | DIA 3": an outlined seal with the day on gold.
function drawWeekSeal(ctx: CanvasRenderingContext2D, day: string) {
  const padding = { x: w(1.8), y: w(1.3) }
  const border = w(0.25)
  const right = ART_WIDTH - w(3.9)
  const top = h(5.5)
  const week = textBlock(ctx, WEEK, {
    size: w(2),
    lineHeight: 1,
    spacing: 0.16,
  })
  const dayText = textBlock(ctx, day, {
    weight: 700,
    size: w(2),
    lineHeight: 1,
    spacing: 0.16,
  })
  const weekWidth = week.width + padding.x * 2
  const dayWidth = dayText.lines.length ? dayText.width + padding.x * 2 : 0
  const height = week.height + padding.y * 2
  const left = right - weekWidth - dayWidth

  ctx.strokeStyle = COLORS.gold
  ctx.lineWidth = border
  ctx.beginPath()
  ctx.rect(left, top, weekWidth + dayWidth, height)
  ctx.stroke()
  fillBlock(ctx, week, left + padding.x, top + padding.y, COLORS.gold)

  if (dayWidth) {
    ctx.fillStyle = COLORS.gold
    ctx.fillRect(left + weekWidth, top, dayWidth, height)
    fillBlock(
      ctx,
      dayText,
      left + weekWidth + padding.x,
      top + padding.y,
      COLORS.ink
    )
  }
}

export const prayerSealArt: Art = {
  images: (data) => [data.photo, background],
  draw(ctx, data, [photo, backgroundImage]) {
    drawSermonFrame(ctx, photo, backgroundImage, data.photoPositionY, {
      kicker: data.weekTheme,
      title: data.title,
      band: data.preacher,
    })
    drawWeekSeal(ctx, data.day)
  },
  label,
}

// Theme as the big title over a full background image, day and its title at the bottom right.
export const prayerThemeArt: Art = {
  images: (data) => [data.photo],
  draw(ctx, data, [photo]) {
    const left = w(11)
    const full = { x: 0, y: 0, width: ART_WIDTH, height: ART_HEIGHT }

    ctx.fillStyle = COLORS.ink
    ctx.fillRect(0, 0, ART_WIDTH, ART_HEIGHT)

    if (photo) {
      drawCover(ctx, photo, full, data.photoPositionY)
      drawFade(ctx, full, [
        [0, 'rgba(20, 18, 16, 0.92)'],
        [0.45, 'rgba(20, 18, 16, 0.7)'],
        [1, 'rgba(20, 18, 16, 0.15)'],
      ])
    } else {
      // Low and to the right, out of the way of a long theme.
      const grid = plusGridSize(3, 3)
      drawPlusGrid(ctx, ART_WIDTH * 0.92 - grid.width, h(40), 3, 3)
    }

    drawChevrons(ctx, CHEVRONS.outline, 0, h(13), w(8.4), COLORS.paper)

    const theme = textBlock(ctx, data.weekTheme, {
      weight: 700,
      size: w(10.5),
      lineHeight: 0.92,
      maxWidth: ART_WIDTH * 0.62,
      fit: true,
    })
    const themeTop = h(22)
    fillBlock(ctx, theme, left, themeTop, COLORS.paper)

    // "—— SEMANA DE ORAÇÃO ——"
    const week = textBlock(ctx, WEEK, {
      size: w(2.1),
      lineHeight: 1,
      spacing: 0.42,
    })
    const rule = { width: w(5), height: w(0.2), gap: w(1.8) }
    const weekTop = themeTop + theme.height + w(2.4)
    const ruleTop = weekTop + (week.height - rule.height) / 2
    const textLeft = left + rule.width + rule.gap

    ctx.fillStyle = COLORS.gold
    ctx.fillRect(left, ruleTop, rule.width, rule.height)
    ctx.fillRect(
      textLeft + week.width + rule.gap,
      ruleTop,
      rule.width,
      rule.height
    )
    fillBlock(ctx, week, textLeft, weekTop, COLORS.gold)

    ctx.fillStyle = 'rgba(198, 185, 140, 0.55)'
    ctx.fillRect(0, ART_HEIGHT - h(16), ART_WIDTH, w(0.2))

    if (data.preacher.trim()) {
      const preacher = textBlock(ctx, `com ${data.preacher}`, {
        size: w(2.4),
        spacing: 0.12,
        maxWidth: ART_WIDTH * 0.4,
      })
      fillBlock(
        ctx,
        preacher,
        left,
        ART_HEIGHT - h(5.5) - preacher.height,
        COLORS.muted
      )
    }

    const right = ART_WIDTH - w(4)
    const bottom = ART_HEIGHT - h(4.2)
    const gap = w(2)
    const day = textBlock(ctx, data.day, {
      weight: 700,
      size: w(6.4),
      lineHeight: 1,
    })
    const titleSize = w(2.5)
    const titleMaxWidth = textBlock(ctx, '0', { size: titleSize }).width * 14
    const title = textBlock(ctx, data.title, {
      size: titleSize,
      lineHeight: 1.15,
      maxWidth: titleMaxWidth,
    })
    const center = bottom - Math.max(day.height, title.height) / 2
    const titleLeft = right - title.width

    fillBlock(ctx, title, titleLeft, center - title.height / 2, COLORS.paper)
    fillBlock(
      ctx,
      day,
      titleLeft - (title.lines.length ? gap : 0) - day.width,
      center - day.height / 2,
      COLORS.gold
    )
  },
  label,
}

// Black half with all the text, image half on the right, a chevron between them.
export const prayerSplitArt: Art = {
  images: (data) => [data.photo],
  draw(ctx, data, [photo]) {
    const half = {
      x: ART_WIDTH / 2,
      y: 0,
      width: ART_WIDTH / 2,
      height: ART_HEIGHT,
    }
    const left = w(6)
    const maxWidth = w(40)
    const gap = w(1.8)

    ctx.fillStyle = COLORS.ink
    ctx.fillRect(0, 0, ART_WIDTH, ART_HEIGHT)
    ctx.fillStyle = COLORS.window
    ctx.fillRect(half.x, half.y, half.width, half.height)

    if (photo) {
      drawCover(ctx, photo, half, data.photoPositionY)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)'
      ctx.fillRect(half.x, half.y, half.width, half.height)
    } else {
      const grid = plusGridSize(4, 3)
      drawPlusGrid(
        ctx,
        half.x + (half.width - grid.width) / 2,
        (ART_HEIGHT - grid.height) / 2,
        4,
        3
      )
    }

    ctx.fillStyle = COLORS.ink
    ctx.fill(
      new Path2D(
        `M${half.x} 0 L${half.x + w(5)} ${ART_HEIGHT / 2} L${half.x} ${ART_HEIGHT} Z`
      )
    )
    drawChevrons(ctx, CHEVRONS.double, w(55.5), h(43), w(5.5), COLORS.gold)

    // Top: week name and theme.
    const week = textBlock(ctx, WEEK, {
      size: w(2),
      lineHeight: 1,
      spacing: 0.32,
    })
    const theme = textBlock(ctx, data.weekTheme, {
      weight: 700,
      size: w(4.2),
      lineHeight: 1,
      maxWidth,
      fit: true,
    })
    const top = h(9)
    fillBlock(ctx, week, left, top, COLORS.gold)
    fillBlock(ctx, theme, left, top + week.height + w(1.2), COLORS.paper)

    // Bottom, stacked upwards: preacher, rule, title, day seal.
    let y = ART_HEIGHT - h(9)
    const preacher = textBlock(ctx, data.preacher, {
      size: w(2.8),
      spacing: 0.06,
      maxWidth,
    })

    if (preacher.lines.length) {
      y -= preacher.height
      fillBlock(ctx, preacher, left, y, COLORS.paperSoft)
      y -= gap + w(0.35)
      ctx.fillStyle = COLORS.olive
      ctx.fillRect(left, y, w(8), w(0.35))
      y -= gap
    }

    const title = textBlock(ctx, data.title, {
      weight: 700,
      size: w(6.4),
      lineHeight: 0.98,
      maxWidth,
      fit: true,
    })
    y -= title.height
    fillBlock(ctx, title, left, y, COLORS.paper)

    const day = textBlock(ctx, data.day, {
      weight: 700,
      size: w(2.2),
      lineHeight: 1,
      spacing: 0.18,
    })

    if (day.lines.length) {
      const padding = { x: w(1.6), y: w(0.9) }
      const height = day.height + padding.y * 2
      y -= gap + height
      ctx.fillStyle = COLORS.gold
      ctx.fillRect(left, y, day.width + padding.x * 2, height)
      fillBlock(ctx, day, left + padding.x, y + padding.y, COLORS.ink)
    }
  },
  label,
}
