import {
  clearDraft,
  clearNoteDraft,
  type Draft,
  handOffDraft,
  readDraft,
  saveDraft,
  saveNoteDraft,
} from '@/entities/letter';

export async function autosaveDraft(draft: Draft) {
  saveDraft(draft);
  if (!draft.draftId) return 'saved';
  try {
    await saveNoteDraft({ ...draft, draftId: draft.draftId });
  } catch {
    return 'failed';
  }
  return 'saved';
}

export const finishDraft = (draft: Draft) => saveDraft({ ...draft, done: true });

export function discardDraft(draftId?: string) {
  clearDraft();
  if (draftId) void clearNoteDraft(draftId).catch(() => undefined);
}

export const continueDraft = (draft: Draft) => handOffDraft(draft);

export function releaseHandoff() {
  const saved = readDraft();
  if (saved?.handoff) saveDraft({ ...saved, handoff: undefined });
}
