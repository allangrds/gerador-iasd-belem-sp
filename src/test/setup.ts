import 'fake-indexeddb/auto'
import { openDB } from 'idb'
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(async () => {
  cleanup()
  // Node-environment tests (like the PDF one) have no localStorage.
  globalThis.localStorage?.clear()
  const db = await openDB('gerador-imagem-igreja', 1, {
    upgrade(db) {
      db.createObjectStore('drafts')
    },
  })
  if (db.objectStoreNames.contains('drafts')) await db.clear('drafts')
  db.close()
})
