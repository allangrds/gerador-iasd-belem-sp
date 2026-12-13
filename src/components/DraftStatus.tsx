import type { usePersistentDraft } from '../lib/usePersistentDraft'

type Draft = Pick<ReturnType<typeof usePersistentDraft>, 'status' | 'retry'>
export function DraftStatus({ draft }: { draft: Draft }) {
  return (
    <p role="status" aria-live="polite">
      {draft.status === 'loading'
        ? 'Carregando rascunho…'
        : draft.status === 'pending'
          ? 'Salvando…'
          : draft.status === 'saved'
            ? 'Salvo neste dispositivo'
            : 'Não foi possível acessar ou salvar o rascunho. As alterações estão apenas nesta sessão.'}
      {draft.status === 'error' && (
        <>
          {' '}
          <button type="button" onClick={draft.retry}>
            Tentar novamente
          </button>
        </>
      )}
    </p>
  )
}
