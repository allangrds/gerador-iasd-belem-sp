import { openDB } from 'idb'
import type { IDBPDatabase } from 'idb'

const database = () =>
  new Promise<IDBPDatabase>((resolve, reject) => {
    let blocked = false
    void openDB('gerador-imagem-igreja', 1, {
      upgrade(db) {
        db.createObjectStore('drafts')
      },
      blocked() {
        blocked = true
        reject(new Error('Database upgrade blocked by another tab'))
      },
      blocking() {
        void connection?.then((db) => db.close()).catch(() => {})
        connection = undefined
      },
      terminated() {
        connection = undefined
      },
    }).then((db) => {
      if (blocked) db.close()
      else resolve(db)
    }, reject)
  })
let connection: ReturnType<typeof database> | undefined
function connect() {
  connection ??= database().catch((error) => {
    connection = undefined
    throw error
  })
  return connection
}
type Pending = { content: unknown; revision: number; promise: Promise<void> }
const queues = new Map<string, Pending>()
export async function readDraft(key: string): Promise<unknown> {
  await queues.get(key)?.promise
  const record = await (await connect()).get('drafts', key)
  if (!record) return undefined
  if (record.version !== 1) throw new Error('Unsupported draft version')
  return record.content
}
export function writeDraft(key: string, content: unknown): Promise<void> {
  const existing = queues.get(key)
  if (existing) {
    existing.content = content
    existing.revision++
    return existing.promise
  }
  const pending: Pending = { content, revision: 0, promise: Promise.resolve() }
  queues.set(key, pending)
  pending.promise = Promise.resolve()
    .then(async () => {
      let written: number
      do {
        written = pending.revision
        const content = pending.content
        const db = await connect()
        const tx = db.transaction('drafts', 'readwrite')
        await Promise.all([
          tx.store.put({ version: 1, updatedAt: Date.now(), content }, key),
          tx.done,
        ])
      } while (written !== pending.revision)
    })
    .finally(() => {
      queues.delete(key)
    })
  return pending.promise
}
export type LegacyDraft = { value: unknown; keys: string[] }
export function readLegacy(key: string): LegacyDraft {
  const fullKey = `gerador_imagem_igreja_${key}`
  const raw = localStorage.getItem(fullKey)
  return {
    value: raw ? JSON.parse(raw) : undefined,
    keys: raw ? [fullKey] : [],
  }
}
export async function loadDraft<T>(
  key: string,
  normalize: (value: unknown) => T,
  legacy: () => LegacyDraft
): Promise<T> {
  const stored = await readDraft(key)
  if (stored !== undefined) return normalize(stored)
  const old = legacy()
  const value = normalize(old.value)
  if (old.keys.length) {
    await writeDraft(key, value)
    for (const oldKey of old.keys) {
      try {
        localStorage.removeItem(oldKey)
      } catch {
        /* Migration is already committed. */
      }
    }
  }
  return value
}

// Validate the shape without rejecting unfinished form values.
export function mergeDraft<T>(defaults: T, value: unknown): T {
  if (value === undefined) return defaults
  if (defaults === null) return value as T
  if (Array.isArray(defaults)) {
    if (!Array.isArray(value)) throw new Error('Invalid draft list')
    return value.map((item) =>
      defaults.length ? mergeDraft(defaults[0], item) : item
    ) as T
  }
  if (typeof defaults === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value))
      throw new Error('Invalid draft')
    const result = { ...value } as Record<string, unknown>
    for (const [key, fallback] of Object.entries(defaults))
      result[key] = mergeDraft(
        fallback,
        (value as Record<string, unknown>)[key]
      )
    return result as T
  }
  if (typeof value !== typeof defaults) throw new Error('Invalid draft field')
  return value as T
}
