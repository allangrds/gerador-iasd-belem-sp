import { usePersistentDraft } from '../../lib/usePersistentDraft'
import { mergeDraft, readLegacy } from '../../lib/storage'
import type { PageModel } from './types'
import { createPageList, pageListReducer } from './usePageList'
import type { PageData, PageList, PageListAction } from './usePageList'

type Draft = PageList & { templates: Record<string, PageData> }
export function usePageDraft(
  key: string,
  models: PageModel[],
  initial: string[]
) {
  const defaults: Draft = {
    ...createPageList(
      initial.map((type) => ({
        type,
        data: models.find((model) => model.type === type)!.defaults(),
      }))
    ),
    templates: {},
  }
  const normalize = (raw: unknown): Draft => {
    const draft = mergeDraft<Draft>({ ...defaults, pages: [] }, raw)
    draft.pages = draft.pages.map((page) => {
      const model = models.find((item) => item.type === page.type)
      if (!model || !Number.isSafeInteger(page.id) || page.id < 1)
        throw new Error('Invalid page')
      return { ...page, data: mergeDraft(model.defaults(), page.data) }
    })
    if (new Set(draft.pages.map((page) => page.id)).size !== draft.pages.length)
      throw new Error('Duplicate page ID')
    if (
      !Number.isSafeInteger(draft.selected) ||
      !Number.isSafeInteger(draft.nextId)
    )
      throw new Error('Invalid page selection')
    draft.selected = Math.max(
      0,
      Math.min(draft.selected, draft.pages.length - 1)
    )
    draft.nextId = Math.max(
      draft.nextId,
      Math.max(0, ...draft.pages.map((page) => page.id)) + 1
    )
    for (const model of models.filter((item) => item.persisted)) {
      if (draft.templates[model.type])
        draft.templates[model.type] = mergeDraft(
          model.defaults(),
          draft.templates[model.type]
        )
    }
    return draft
  }
  const draft = usePersistentDraft(key, defaults, normalize, () => {
    const keys: string[] = []
    const templates: Record<string, PageData> = {}
    for (const model of models.filter((item) => item.persisted)) {
      const old = readLegacy(`${key}_${model.type}`)
      keys.push(...old.keys)
      if (old.value !== undefined)
        templates[model.type] = mergeDraft(model.defaults(), old.value)
    }
    return {
      keys,
      value: {
        ...defaults,
        templates,
        pages: defaults.pages.map((page) => ({
          ...page,
          data: templates[page.type] ?? page.data,
        })),
      },
    }
  })
  function dispatch(action: PageListAction) {
    draft.setValue((current) => {
      const next = pageListReducer(current, action)
      const templates = { ...current.templates }
      if (action.kind === 'update') {
        const page = next.pages[action.index]
        if (models.find((model) => model.type === page.type)?.persisted)
          templates[page.type] = page.data
      }
      return { ...next, templates }
    })
  }
  return { ...draft, dispatch }
}
