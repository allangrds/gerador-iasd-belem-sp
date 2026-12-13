import { StrictMode } from 'react'
import { act, renderHook, waitFor } from '@testing-library/react'
import { usePersistentDraft } from './usePersistentDraft'
import { readDraft, writeDraft } from './storage'

const defaults = { title: '' }
it('hydrates before saving and flushes edits on navigation', async () => {
  await writeDraft('hook', { title: 'Existing' })
  const first = renderHook(() => usePersistentDraft('hook', defaults))
  await waitFor(() => expect(first.result.current.ready).toBe(true))
  expect(first.result.current.value.title).toBe('Existing')
  act(() => first.result.current.setValue({ title: 'Edited' }))
  first.unmount()
  const second = renderHook(() => usePersistentDraft('hook', defaults))
  await waitFor(() => expect(second.result.current.ready).toBe(true))
  expect(second.result.current.value.title).toBe('Edited')
  expect(await readDraft('hook')).toEqual({ title: 'Edited' })
})

it('retains edits and retries after a write failure', async () => {
  const hook = renderHook(() => usePersistentDraft('retry', defaults))
  await waitFor(() => expect(hook.result.current.ready).toBe(true))
  const put = vi
    .spyOn(IDBObjectStore.prototype, 'put')
    .mockImplementationOnce(() => {
      throw new Error('quota')
    })
  act(() => hook.result.current.setValue({ title: 'Keep edit' }))
  await waitFor(() => expect(hook.result.current.status).toBe('error'))
  expect(hook.result.current.value.title).toBe('Keep edit')
  put.mockRestore()
  act(() => hook.result.current.retry())
  await waitFor(() => expect(hook.result.current.status).toBe('saved'))
  expect(await readDraft('retry')).toEqual({ title: 'Keep edit' })
})

it('never overwrites an incompatible saved record with defaults', async () => {
  await writeDraft('invalid', { title: 12 })
  const hook = renderHook(() => usePersistentDraft('invalid', defaults))
  await waitFor(() => expect(hook.result.current.status).toBe('error'))
  act(() => hook.result.current.setValue({ title: 'In memory' }))
  hook.unmount()
  expect(await readDraft('invalid')).toEqual({ title: 12 })
})

it('restores correctly under StrictMode without saving defaults', async () => {
  await writeDraft('strict', { title: 'Existing' })
  const hook = renderHook(() => usePersistentDraft('strict', defaults), {
    wrapper: StrictMode,
  })
  await waitFor(() => expect(hook.result.current.ready).toBe(true))
  expect(hook.result.current.value.title).toBe('Existing')
  hook.unmount()
  expect(await readDraft('strict')).toEqual({ title: 'Existing' })
})
