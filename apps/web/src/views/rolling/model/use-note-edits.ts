import { readErrorMessage } from '@thanksletter/api';

import type { RollingNote } from '@/entities/rolling-paper';
import { useDeleteNote } from '@/features/delete-note';
import { recolorNote } from '@/features/edit-note';

import type { Dialogs } from './use-dialogs';
import type { PaperState } from './use-paper-state';

type EditDeps = { state: PaperState; dialogs: Dialogs; notify: (text: string) => void };

export function useNoteEdits({ state, dialogs, notify }: EditDeps) {
  const deleteNote = useDeleteNote();

  function remove(note: RollingNote) {
    const owner = state.owner;
    const index = state.paper.findIndex((item) => item.id === note.id);
    void deleteNote({
      note,
      onDelete: () => {
        state.patchNotes(owner, (notes) => notes.filter((item) => item.id !== note.id));
        dialogs.closeDialog('note');
        notify('');
      },
      onRestore: () =>
        state.patchNotes(owner, (notes) => [
          ...notes.slice(0, index),
          note,
          ...notes.slice(index).filter((item) => item.id !== note.id),
        ]),
    });
  }

  async function recolor(color: string) {
    const target = state.notes.find((note) => note.id === state.selected);
    if (!target) return;
    const owner = state.owner;
    try {
      const next = await recolorNote(target, color);
      state.patchNotes(owner, (notes) => notes.map((note) => (note.id === next.id ? next : note)));
      if (state.owner === owner) state.select(next);
    } catch (error) {
      notify(readErrorMessage(error));
    }
  }

  return { remove, recolor: (color: string) => void recolor(color) };
}
