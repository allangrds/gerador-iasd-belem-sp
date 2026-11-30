import { loadImage } from '../../../lib/image'
import { ART_HEIGHT, ART_WIDTH, artFont } from './canvas'
import type { Art, ThumbData } from './canvas'
import { eventBandArt, eventSpeakerArt, eventTalkArt } from './event'
import { prayerSealArt, prayerSplitArt, prayerThemeArt } from './prayer'

export type { ThumbData }

export const thumbnailArt = {
  'prayer-seal': prayerSealArt,
  'prayer-theme': prayerThemeArt,
  'prayer-split': prayerSplitArt,
  'event-talk': eventTalkArt,
  'event-band': eventBandArt,
  'event-speaker': eventSpeakerArt,
} satisfies Record<string, Art>

export type ArtId = keyof typeof thumbnailArt

// Canvas text only uses web fonts that are already loaded, so load them first.
function loadFonts() {
  return Promise.all(
    [400, 700].map((weight) =>
      document.fonts?.load(artFont(weight as 400 | 700, 10))
    )
  )
}

// Links need CORS so the JPG can be exported; a broken image is left out.
function loadOptional(src: string | null | undefined) {
  if (!src) {
    return Promise.resolve(null)
  }

  return loadImage(
    src,
    src.startsWith('data:') ? undefined : 'anonymous'
  ).catch(() => null)
}

// Loads what the art needs and hands back the function that paints it, so the preview
// and the JPG come from the same drawing.
export async function loadArt(id: ArtId, data: ThumbData) {
  const art: Art = thumbnailArt[id]
  const [images] = await Promise.all([
    Promise.all(art.images(data).map(loadOptional)),
    loadFonts(),
  ])

  // Drawn in 1280 px units and scaled, so a small preview has the same layout as the JPG.
  return (canvas: HTMLCanvasElement, width: number) => {
    const scale = width / ART_WIDTH
    canvas.width = width
    canvas.height = Math.round(ART_HEIGHT * scale)
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      throw new Error('Canvas is not available')
    }

    ctx.scale(scale, scale)
    art.draw(ctx, data, images)
  }
}

export function artLabel(id: ArtId, data: ThumbData) {
  return (thumbnailArt[id] as Art).label(data)
}
