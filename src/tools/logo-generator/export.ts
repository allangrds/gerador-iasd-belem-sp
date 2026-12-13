import { downloadBlob } from '../../lib/download'
import type { LogoArt } from './logo'

export const PNG_WIDTH = 2200

export async function renderLogoPng(art: LogoArt): Promise<Blob> {
  const url = URL.createObjectURL(
    new Blob([art.svg], { type: 'image/svg+xml' })
  )
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('SVG could not load'))
      image.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = PNG_WIDTH
    canvas.height = Math.round((PNG_WIDTH * art.height) / art.width)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas unavailable')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))),
        'image/png'
      )
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function downloadLogo(
  art: LogoArt,
  format: 'png' | 'svg',
  fileName: string
) {
  const blob =
    format === 'svg'
      ? new Blob([art.svg], { type: 'image/svg+xml' })
      : await renderLogoPng(art)
  downloadBlob(blob, fileName)
}
