import type { ReactNode } from 'react'
import styles from './Editor.module.css'

type YouTubeListPreviewProps = {
  // The video title under the thumbnail, as it would appear on YouTube.
  title: string
  children: ReactNode
}

export function YouTubeListPreview({
  title,
  children,
}: YouTubeListPreviewProps) {
  return (
    <section aria-labelledby="como-aparece" className={styles.listPreview}>
      <div className={styles.listPreviewText}>
        <h2 id="como-aparece" className={styles.panelTitleSmall}>
          Como aparece no YouTube
        </h2>
        <p className={styles.muted}>
          No celular a capa fica pequena. Confira se o título continua legível.
        </p>
      </div>
      <div className={styles.listItem} aria-hidden="true">
        <div className={styles.listThumb}>{children}</div>
        <span className={styles.listTitle}>{title}</span>
        <span className={styles.listChannel}>
          Igreja Adventista do Belém SP
        </span>
      </div>
    </section>
  )
}
