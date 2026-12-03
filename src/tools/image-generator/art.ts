import background from '../../assets/notices-background.png'
import { fillSpaced } from '../../lib/canvasText'
import { loadImage } from '../../lib/image'
import {
  headingFont,
  nameFont,
  paginate,
  type Notice,
  type NoticeRow,
} from './layout'

export type Artwork = {
  pages: NoticeRow[][]
  paint: (canvas: HTMLCanvasElement, index: number, width: number) => void
}
const GREEN = '#d6de83'
let assets: Promise<HTMLImageElement> | undefined
function loadAssets() {
  assets ??= Promise.all([
    loadImage(background),
    document.fonts.load(headingFont(62)),
    document.fonts.load(nameFont),
  ])
    .then(([image]) => image)
    .catch((error) => {
      assets = undefined
      throw error
    })
  return assets
}

function star(ctx: CanvasRenderingContext2D, y: number) {
  ctx.strokeStyle = GREEN
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5
    ctx.beginPath()
    ctx.moveTo(127, y)
    ctx.lineTo(127 + Math.cos(angle) * 23.8, y + Math.sin(angle) * 23.8)
    ctx.stroke()
  }
}

export async function createArtwork(
  notices: Notice[],
  height: number,
  month: string
): Promise<Artwork> {
  const image = await loadAssets()
  const measure = document.createElement('canvas').getContext('2d')
  if (!measure)
    throw new Error('Não foi possível abrir a prévia. Tente novamente.')
  const pages = paginate(measure, notices, height)
  return {
    pages,
    paint(canvas, index, width) {
      canvas.width = width
      canvas.height = Math.round((height * width) / 1080)
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Não foi possível gerar a imagem.')
      ctx.scale(width / 1080, width / 1080)
      const scale = Math.max(
        1080 / image.naturalWidth,
        height / image.naturalHeight
      )
      ctx.drawImage(
        image,
        (1080 - image.naturalWidth * scale) / 2,
        (height - image.naturalHeight * scale) / 2,
        image.naturalWidth * scale,
        image.naturalHeight * scale
      )
      ctx.textBaseline = 'top'
      ctx.font = headingFont(142)
      ctx.fillStyle = GREEN
      ctx.fillText('AVISOS', 88, 80)
      ctx.fillStyle = '#fff'
      ctx.fillText('PRÓXIMOS DIAS', 88, 220)
      ctx.font = '700 22px GillSans'
      ctx.fillStyle = GREEN
      const [year, monthNumber] = month.split('-').map(Number)
      const monthName = month
        ? new Date(year, monthNumber - 1, 1)
            .toLocaleDateString('pt-BR', { month: 'long' })
            .toLocaleUpperCase('pt-BR')
        : ''
      fillSpaced(ctx, month ? `${monthName} | ${year}` : '', 650, 116, 5)
      for (const row of pages[index]) {
        star(ctx, row.y + 42)
        ctx.font = headingFont(62)
        ctx.fillStyle = '#fff'
        row.dateLines.forEach((line, i) =>
          ctx.fillText(line, 205, row.y + i * 78)
        )
        ctx.font = nameFont
        ctx.fillStyle = GREEN
        row.lines.forEach((line, i) =>
          fillSpaced(
            ctx,
            line,
            205,
            row.y + row.dateLines.length * 78 - 8 + i * 30,
            4
          )
        )
      }
    },
  }
}
