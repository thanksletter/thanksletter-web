import {
  clearDraft,
  clearNoteDraft,
  type Draft,
  handOffDraft,
  markDraftSynced,
  readDraft,
  saveDraft,
  saveNoteDraft,
} from '@/entities/letter';

let serverQueue: Promise<unknown> = Promise.resolve();

export function autosaveDraft(draft: Draft) {
  const revision = saveDraft(draft);
  const { draftId } = draft;
  if (!draftId) return Promise.resolve('saved' as const);
  const saving = serverQueue.then(async () => {
    try {
      await saveNoteDraft({ ...draft, draftId });
    } catch {
      return 'failed' as const;
    }
    markDraftSynced(draftId, revision);
    return 'saved' as const;
  });
  serverQueue = saving;
  return saving;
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
