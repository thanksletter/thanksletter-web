import { clearDraft, type Draft, handOffDraft, readDraft, saveDraft } from '@/entities/letter';

export const autosaveDraft = (draft: Draft) => (saveDraft(draft) ? 'saved' : 'failed');

export const finishDraft = (draft: Draft) => saveDraft({ ...draft, done: true });

export const discardDraft = () => clearDraft();

export const continueDraft = (draft: Draft) => handOffDraft(draft);

export function releaseHandoff() {
  const saved = readDraft();
  if (saved?.handoff) saveDraft({ ...saved, handoff: undefined });
}
