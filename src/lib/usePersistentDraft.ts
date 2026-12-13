import { useCallback, useEffect, useRef, useState } from 'react'
import type { SetStateAction } from 'react'
import { loadDraft, mergeDraft, readLegacy, writeDraft } from './storage'
import type { LegacyDraft } from './storage'

export function usePersistentDraft<T>(
  key: string,
  defaults: T,
  normalize?: (value: unknown) => T,
  legacy?: () => LegacyDraft
) {
  const config = useRef({ defaults, normalize, legacy })
  const [value, setState] = useState(defaults)
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState<
    'loading' | 'saved' | 'pending' | 'error'
  >('loading')
  const current = useRef(defaults)
  const dirty = useRef(false)
  const writable = useRef(false)
  const mounted = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const started = useRef(0)
  const revision = useRef(0)
  const hydration = useRef(0)
  const flush = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = undefined
    started.current = 0
    if (!dirty.current || !writable.current) return
    dirty.current = false
    const savedRevision = revision.current
    void writeDraft(key, current.current)
      .then(() => {
        if (mounted.current && revision.current === savedRevision)
          setStatus('saved')
      })
      .catch(() => {
        dirty.current = true
        if (mounted.current) setStatus('error')
      })
  }, [key])
  const hydrate = useCallback(async () => {
    const request = ++hydration.current
    try {
      const { defaults, normalize, legacy } = config.current
      const restored = await loadDraft(
        key,
        normalize ?? ((raw) => mergeDraft(defaults, raw)),
        legacy ?? (() => readLegacy(key))
      )
      if (!mounted.current || request !== hydration.current) return
      writable.current = true
      // A retry after a read failure must not overwrite edits made in memory.
      if (!dirty.current) {
        current.current = restored
        setState(restored)
      }
      setReady(true)
      setStatus(dirty.current ? 'pending' : 'saved')
      flush()
    } catch {
      if (mounted.current && request === hydration.current) {
        setReady(true)
        setStatus('error')
      }
    }
  }, [key, flush])
  useEffect(() => {
    mounted.current = true
    void hydrate()
    const hidden = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    document.addEventListener('visibilitychange', hidden)
    const generation = hydration
    return () => {
      mounted.current = false
      generation.current++
      document.removeEventListener('visibilitychange', hidden)
      flush()
    }
  }, [hydrate, flush])
  const setValue = useCallback(
    (next: SetStateAction<T>) => {
      current.current =
        typeof next === 'function'
          ? (next as (previous: T) => T)(current.current)
          : next
      setState(current.current)
      dirty.current = true
      revision.current++
      if (!writable.current) return
      setStatus('pending')
      clearTimeout(timer.current)
      started.current ||= Date.now()
      timer.current = setTimeout(
        flush,
        Math.max(0, Math.min(300, 1000 - (Date.now() - started.current)))
      )
    },
    [flush]
  )
  const retry = () => {
    if (writable.current) flush()
    else void hydrate()
  }
  return { value, setValue, ready, status, retry }
}
