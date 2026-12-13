import { parse } from 'opentype.js'
import type { Font } from 'opentype.js'
import lateral from './assets/lateral.svg?raw'
import centered from './assets/centered.svg?raw'
import fontUrl from './assets/advent-sans.otf?url'
import { slugify } from '../../lib/slugify'

export type LogoModel = 'lateral' | 'centered'
export type LogoOptions = { name: string; model: LogoModel; color: string }
export type LogoArt = {
  svg: string
  width: number
  height: number
  lines: string[]
}

export const PALETTE = [
  { name: 'Preto', hex: '#12100b' },
  { name: 'Branco', hex: '#ffffff' },
  { name: 'Divisão', hex: '#003366' },
  { name: 'Denim', hex: '#2f557f' },
  { name: 'Ming', hex: '#3e8391' },
  { name: 'Tree Frog', hex: '#448d21' },
  { name: 'Cool', hex: '#4d7549' },
  { name: 'Emperor', hex: '#4b207f' },
  { name: 'Grapevine', hex: '#7f264a' },
  { name: 'Earth', hex: '#5e3929' },
  { name: 'Campfire', hex: '#e36520' },
  { name: 'Warm', hex: '#ffa92d' },
]

let fontPromise: Promise<Font> | undefined
export function loadLogoFont() {
  fontPromise ??= fetch(fontUrl)
    .then(async (response) => {
      if (!response.ok) throw new Error('Font unavailable')
      return parse(await response.arrayBuffer())
    })
    .catch((error: unknown) => {
      fontPromise = undefined
      throw error
    })
  return fontPromise
}

// Coordinates and typography match the Portuguese templates of the official generator.
const templates = {
  lateral: {
    source: lateral,
    size: 62.28,
    lineHeight: 74.14,
    maxWidth: 811.49,
    baseline: 673.56,
    bottom: 570.89,
    x: 737.02,
    left: 380.58,
    top: 307.84,
    right: 1548.51,
  },
  centered: {
    source: centered,
    size: 57.88,
    lineHeight: 68.9,
    maxWidth: 753.61,
    baseline: 561.28,
    bottom: 465.86,
    x: 376.805,
    left: 0,
    top: 0,
    right: 753.61,
  },
}

export function buildLogo(options: LogoOptions, font: Font): LogoArt {
  const cfg = templates[options.model]
  const name = options.name
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleUpperCase('pt-BR')
  const measure = (text: string) => font.getAdvanceWidth(text, cfg.size)
  const lines: string[] = []
  if (name) {
    const words = name.split(' ')
    let first = words.shift()!
    while (words.length && measure(`${first} ${words[0]}`) <= cfg.maxWidth) {
      first += ` ${words.shift()}`
    }
    lines.push(first)
    if (words.length) lines.push(words.join(' '))
  }
  let left = cfg.left
  let right = cfg.right
  let top = cfg.top
  let bottom = cfg.bottom
  const paths = lines.map((line, i) => {
    const x = options.model === 'centered' ? cfg.x - measure(line) / 2 : cfg.x
    const y = cfg.baseline + i * cfg.lineHeight
    const path = font.getPath(line, x, y, cfg.size)
    const box = path.getBoundingBox()
    left = Math.min(left, x, box.x1)
    right = Math.max(right, x + measure(line), box.x2)
    top = Math.min(top, box.y1)
    bottom = Math.max(bottom, y + cfg.size * 0.3, box.y2)
    return `<path d="${path.toPathData(2)}"/>`
  })
  const width = right - left + 80
  const height = bottom - top + 70
  const brand = cfg.source.replace(/<\/?svg[^>]*>/g, '').trim()
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left - 40} ${top - 40} ${width} ${height}" width="${width}" height="${height}"><g fill="${options.color}">${brand}${paths.join('')}</g></svg>`,
    width,
    height,
    lines,
  }
}

export function buildFileName(
  name: string,
  model: LogoModel,
  color: string,
  extension: 'png' | 'svg'
) {
  return `${slugify(name) || 'igreja-adventista'}-logo-iasd-${model === 'lateral' ? 'lateral' : 'centralizado'}-${slugify(color)}.${extension}`
}
