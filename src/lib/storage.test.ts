import { readDraft, writeDraft, loadDraft } from './storage'

it('stores isolated, versioned drafts', async () => {
  await writeDraft('one', { title: 'Saved' })
  expect(await readDraft('one')).toEqual({ title: 'Saved' })
  expect(await readDraft('other')).toBeUndefined()
})

it('migrates legacy data only after saving and gives IndexedDB priority', async () => {
  const key = 'gerador_imagem_igreja_legacy'
  localStorage.setItem(key, JSON.stringify({ title: 'Old' }))
  const normalize = (value: unknown) => value as { title: string }
  expect(
    await loadDraft('legacy', normalize, () => ({
      value: JSON.parse(localStorage.getItem(key)!),
      keys: [key],
    }))
  ).toEqual({ title: 'Old' })
  expect(localStorage.getItem(key)).toBeNull()
  localStorage.setItem(key, JSON.stringify({ title: 'Stale' }))
  expect(
    await loadDraft('legacy', normalize, () => {
      throw new Error('must not migrate')
    })
  ).toEqual({ title: 'Old' })
})

it('keeps legacy keys if the migration transaction fails', async () => {
  const key = 'gerador_imagem_igreja_failed'
  localStorage.setItem(key, '{"title":"Keep me"}')
  const put = vi
    .spyOn(IDBObjectStore.prototype, 'put')
    .mockImplementationOnce(() => {
      throw new Error('quota')
    })
  await expect(
    loadDraft(
      'failed',
      (raw) => raw,
      () => ({ value: { title: 'Keep me' }, keys: [key] })
    )
  ).rejects.toThrow('quota')
  expect(localStorage.getItem(key)).toContain('Keep me')
  put.mockRestore()
})
