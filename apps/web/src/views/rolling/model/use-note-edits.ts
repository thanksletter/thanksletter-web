import { readErrorMessage } from '@thanksletter/api';

import type { RollingNote } from '@/entities/rolling-paper';
import { useDeleteNote } from '@/features/delete-note';
import { useRecolorNote } from '@/features/edit-note';

import type { Dialogs } from './use-dialogs';
import type { PaperState } from './use-paper-state';

type EditDeps = { state: PaperState; dialogs: Dialogs; notify: (text: string) => void };

export function useNoteEdits({ state, dialogs, notify }: EditDeps) {
  const deleteNote = useDeleteNote();
  const recolorNote = useRecolorNote();

  function remove(note: RollingNote) {
    const owner = state.owner;
    void deleteNote({
      paperKey: owner,
      note,
      onDelete: () => {
        state.syncNotes(owner);
        dialogs.closeDialog('note');
        notify('');
      },
      onRestore: () => state.syncNotes(owner),
    });
  }

  async function recolor(color: string) {
    const target = state.notes.find((note) => note.id === state.selected);
    if (!target) return;
    const owner = state.owner;
    try {
      const next = await recolorNote.mutateAsync({ paperKey: owner, note: target, color });
      if (state.owner === owner) state.select(next);
    } catch (error) {
      notify(readErrorMessage(error));
    }
  }

  return { remove, recolor: (color: string) => void recolor(color) };
}
