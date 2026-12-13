import { useCallback, useEffect, useRef, useState } from 'react'
import { mergeDraft } from '../../lib/storage'
import { usePersistentDraft } from '../../lib/usePersistentDraft'
import {
  fileNameFromUrl,
  formatBytes,
  loadImage,
  readAsDataUrl,
} from '../../lib/image'
import type { Photo } from '../../lib/image'

export type PhotoSource = 'file' | 'url'

export type ThumbnailKind = 'sermon' | 'prayer' | 'event'

export type PrayerLayout = 'seal' | 'theme' | 'split'

export type EventLayout = 'talk' | 'band' | 'speaker'

type Fields = {
  kind: ThumbnailKind
  prayerLayout: PrayerLayout
  eventLayout: EventLayout
  title: string
  preacher: string
  weekTheme: string
  day: string
  eventType: string
  photoSource: PhotoSource
  photoUrl: string
  photoPositionY: number
}

const STORAGE_KEY = 'youtube_thumbnail'

export const TITLE_MAX_LENGTH = 45

export const PHOTO_URL_ERROR =
  'Não conseguimos abrir essa imagem. Use o link direto do arquivo ou envie a foto pelo computador.'

export const PHOTO_FILE_ERROR = 'Esse arquivo não é uma imagem. Use JPG ou PNG.'

const DEFAULT_FIELDS: Fields = {
  kind: 'sermon',
  prayerLayout: 'seal',
  eventLayout: 'talk',
  title: '',
  preacher: '',
  weekTheme: '',
  day: '',
  eventType: '',
  photoSource: 'file',
  photoUrl: '',
  photoPositionY: 30,
}

export function useThumbnailForm() {
  const defaults = { ...DEFAULT_FIELDS, photo: null as Photo | null }
  const draft = usePersistentDraft(STORAGE_KEY, defaults, (raw) => {
    const value = mergeDraft(defaults, raw)
    if (
      !['sermon', 'prayer', 'event'].includes(value.kind) ||
      !['seal', 'theme', 'split'].includes(value.prayerLayout) ||
      !['talk', 'band', 'speaker'].includes(value.eventLayout) ||
      !['file', 'url'].includes(value.photoSource)
    )
      throw new Error('Invalid thumbnail options')
    if (value.photo)
      value.photo = mergeDraft({ src: '', name: '', detail: '' }, value.photo)
    return value
  })
  const fields = draft.value
  const setFields = draft.setValue
  const photo = fields.photo
  const setPhoto = useCallback(
    (photo: Photo | null) => setFields((current) => ({ ...current, photo })),
    [setFields]
  )
  const [photoError, setPhotoError] = useState<string | null>(null)
  // Ignores results from photo loads that finished after a newer one started.
  const photoRequest = useRef(0)
  const restoredPhoto = useRef(false)

  const update = useCallback(
    (patch: Partial<Fields>) => {
      setFields((current) => ({ ...current, ...patch }))
    },
    [setFields]
  )

  const loadFromFile = useCallback(
    async (file: File) => {
      const request = ++photoRequest.current

      if (!file.type.startsWith('image/')) {
        setPhotoError(PHOTO_FILE_ERROR)
        return
      }

      try {
        const src = await readAsDataUrl(file)
        const image = await loadImage(src)

        if (request === photoRequest.current) {
          setPhoto({
            src,
            name: file.name,
            detail: `${formatBytes(file.size)} · ${image.naturalWidth} × ${image.naturalHeight}`,
          })
          setPhotoError(null)
        }
      } catch {
        if (request === photoRequest.current) {
          setPhotoError(PHOTO_FILE_ERROR)
        }
      }
    },
    [setPhoto]
  )

  const loadFromUrl = useCallback(
    async (url: string) => {
      const request = ++photoRequest.current
      const src = url.trim()

      if (!src) {
        setPhoto(null)
        setPhotoError(null)
        return
      }

      try {
        // Loading with CORS up front: without it the export would fail later.
        const image = await loadImage(src, 'anonymous')

        if (request === photoRequest.current) {
          setPhoto({
            src,
            name: fileNameFromUrl(src),
            detail: `${image.naturalWidth} × ${image.naturalHeight}`,
          })
          setPhotoError(null)
        }
      } catch {
        if (request === photoRequest.current) {
          setPhoto(null)
          setPhotoError(PHOTO_URL_ERROR)
        }
      }
    },
    [setPhoto]
  )

  useEffect(() => {
    if (!draft.ready || restoredPhoto.current) return
    restoredPhoto.current = true
    const { photoSource, photoUrl } = fields

    if (photoSource === 'url' && photoUrl && !photo) {
      void Promise.resolve().then(() => loadFromUrl(photoUrl))
    }
  }, [draft.ready, fields, photo, loadFromUrl])

  const setPhotoSource = useCallback(
    (photoSource: PhotoSource) => {
      photoRequest.current += 1
      setPhoto(null)
      setPhotoError(null)
      update({ photoSource })

      if (photoSource === 'url' && fields.photoUrl) {
        loadFromUrl(fields.photoUrl)
      }
    },
    [fields.photoUrl, loadFromUrl, update, setPhoto]
  )

  const removePhoto = useCallback(() => {
    photoRequest.current += 1
    setPhoto(null)
    setPhotoError(null)
    update({ photoUrl: '' })
  }, [update, setPhoto])

  // Keeps the chosen type and layout: only the content is cleared.
  const clear = useCallback(() => {
    photoRequest.current += 1
    setFields((current) => ({
      ...DEFAULT_FIELDS,
      photo: null,
      kind: current.kind,
      prayerLayout: current.prayerLayout,
      eventLayout: current.eventLayout,
    }))
    setPhoto(null)
    setPhotoError(null)
  }, [setFields, setPhoto])

  const required = {
    sermon: [fields.title, fields.preacher],
    prayer: [fields.title, fields.weekTheme],
    event: [fields.title, fields.eventType],
  }[fields.kind]

  return {
    ...fields,
    draft,
    photo,
    photoError,
    canExport: required.every((value) => value.trim() !== ''),
    update,
    loadFromFile,
    loadFromUrl,
    setPhotoSource,
    removePhoto,
    clear,
  }
}
