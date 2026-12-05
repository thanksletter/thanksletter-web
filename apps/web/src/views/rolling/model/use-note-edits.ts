import type { RollingNote } from '@/entities/rolling-paper';
import { useDeleteNote } from '@/features/delete-note';
import { recolorNote } from '@/features/edit-note';

import type { Dialogs } from './use-dialogs';
import type { PaperState } from './use-paper-state';

type EditDeps = { state: PaperState; dialogs: Dialogs; notify: (text: string) => void };

export function useNoteEdits({ state, dialogs, notify }: EditDeps) {
  const deleteNote = useDeleteNote();

  function remove(note: RollingNote) {
    const loaded = state.loadId.current;
    deleteNote({
      owner: state.owner,
      paper: state.paper,
      note,
      isCurrent: () => state.loadId.current === loaded,
      onDelete: (next) => {
        state.commit(next);
        dialogs.closeDialog('note');
        notify('');
      },
      onRestore: (next) => state.commit(next),
    });
  }

  function recolor(color: string) {
    const target = state.notes.find((note) => note.id === state.selected);
    if (!target) return;
    state.commit(recolorNote(state.owner, state.paper, target.id, color));
    state.select({ ...target, color });
  }

  return { remove, recolor };
}
