import { downloadBlob } from '../../lib/download'
import type { Artwork } from './art'

function jpeg(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error('Não foi possível criar o JPG.')),
      'image/jpeg',
      0.92
    )
  )
}
function bytes(blob: Blob) {
  return new Promise<Uint8Array>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer))
    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(blob)
  })
}
export async function exportImages(
  art: Artwork,
  destination: string,
  month: string,
  index?: number
) {
  const canvas = document.createElement('canvas')
  const base = `avisos-${destination}-${month}`
  if (index !== undefined) {
    art.paint(canvas, index, 1080)
    downloadBlob(
      await jpeg(canvas),
      `${base}-${String(index + 1).padStart(2, '0')}.jpg`
    )
    return
  }
  const { zipSync } = await import('fflate')
  const files: Record<string, Uint8Array> = {}
  for (let i = 0; i < art.pages.length; i++) {
    art.paint(canvas, i, 1080)
    files[`${String(i + 1).padStart(2, '0')}-avisos.jpg`] = await bytes(
      await jpeg(canvas)
    )
  }
  downloadBlob(new Blob([zipSync(files, { level: 0 })]), `${base}.zip`)
}
