import { act, renderHook, waitFor } from '@testing-library/react'
import { bulletinModels } from '../../tools/bulletin/models'
import { usePageDraft } from './usePageDraft'
import { writeDraft } from '../../lib/storage'

it('restores empty timelines and keeps IDs monotonic after removals', async () => {
  await writeDraft('empty', {
    pages: [],
    selected: 0,
    nextId: 12,
    templates: {},
  })
  const hook = renderHook(() =>
    usePageDraft('empty', bulletinModels, ['cover'])
  )
  await waitFor(() => expect(hook.result.current.ready).toBe(true))
  expect(hook.result.current.value.pages).toEqual([])
  expect(hook.result.current.value.nextId).toBe(12)
})

it('preserves independent duplicated pages, photos and reusable model settings', async () => {
  const hook = renderHook(() =>
    usePageDraft('pages', bulletinModels, ['cover'])
  )
  await waitFor(() => expect(hook.result.current.ready).toBe(true))
  act(() =>
    hook.result.current.dispatch({
      kind: 'update',
      index: 0,
      patch: { title: 'Original' },
    })
  )
  act(() => hook.result.current.dispatch({ kind: 'duplicate', index: 0 }))
  act(() =>
    hook.result.current.dispatch({
      kind: 'update',
      index: 1,
      patch: { title: 'Copy' },
    })
  )
  act(() =>
    hook.result.current.dispatch({
      kind: 'add',
      type: 'photos',
      data: {
        ...bulletinModels.find((model) => model.type === 'photos')!.defaults(),
        images: [
          { src: 'data:image/png;base64,abc', name: 'Photo', detail: '' },
        ],
      },
    })
  )
  hook.unmount()
  const restored = renderHook(() =>
    usePageDraft('pages', bulletinModels, ['cover'])
  )
  await waitFor(() => expect(restored.result.current.ready).toBe(true))
  const state = restored.result.current.value
  expect(state.pages.map((page) => page.data.title)).toEqual([
    'Original',
    'Copy',
    'Reveja os momentos do culto',
  ])
  expect(state.templates.cover.title).toBe('Copy')
  expect(state.pages[2].data.images).toEqual([
    { src: 'data:image/png;base64,abc', name: 'Photo', detail: '' },
  ])
})

it('migrates model preferences to initial pages and reusable settings', async () => {
  localStorage.setItem(
    'gerador_imagem_igreja_bulletin_cover',
    JSON.stringify({ title: 'Legacy cover' })
  )
  const hook = renderHook(() =>
    usePageDraft('bulletin', bulletinModels, ['cover', 'photos'])
  )
  await waitFor(() => expect(hook.result.current.ready).toBe(true))
  expect(hook.result.current.value.pages[0].data.title).toBe('Legacy cover')
  expect(hook.result.current.value.templates.cover.title).toBe('Legacy cover')
  expect(
    localStorage.getItem('gerador_imagem_igreja_bulletin_cover')
  ).toBeNull()
})
