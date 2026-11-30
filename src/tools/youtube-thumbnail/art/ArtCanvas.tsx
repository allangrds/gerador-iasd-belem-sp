import { useEffect, useRef, useState } from 'react'
import styles from './ArtCanvas.module.css'
import { artLabel, loadArt } from '.'
import type { ArtId, ThumbData } from '.'

type ArtCanvasProps = {
  id: ArtId
  data: ThumbData
}

// The preview is the same drawing as the JPG, painted at the size it is shown.
export function ArtCanvas({ id, data }: ArtCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const canvas = ref.current!
    const measure = () =>
      setWidth(Math.round(canvas.clientWidth * window.devicePixelRatio))

    measure()

    if (typeof ResizeObserver === 'undefined') {
      return
    }

    const observer = new ResizeObserver(measure)
    observer.observe(canvas)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!width) {
      return
    }

    let active = true

    loadArt(id, data)
      .then((paint) => {
        if (active && ref.current) {
          paint(ref.current, width)
        }
      })
      .catch(() => {
        // Without canvas the preview just stays blank; the download reports its own errors.
      })

    return () => {
      active = false
    }
  }, [id, data, width])

  return (
    <canvas
      ref={ref}
      className={styles.canvas}
      role="img"
      aria-label={`Thumbnail: ${artLabel(id, data)}`}
    />
  )
}
