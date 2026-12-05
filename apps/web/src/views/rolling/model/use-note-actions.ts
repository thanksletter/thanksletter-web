import { useState } from 'react';

import { type RollingNote } from '@/entities/rolling-paper';

import { authorFriend } from './people';
import { useAuthorProfile } from './use-author-profile';
import type { Dialogs } from './use-dialogs';
import { useNoteEdits } from './use-note-edits';
import { useNoteReport } from './use-note-report';
import type { PaperNavigation } from './use-paper-navigation';
import type { PaperState } from './use-paper-state';

type NoteActionDeps = {
  state: PaperState;
  dialogs: Dialogs;
  navigation: PaperNavigation;
  notify: (text: string) => void;
};

export function useNoteActions({ state, dialogs, navigation, notify }: NoteActionDeps) {
  const { remove, recolor } = useNoteEdits({ state, dialogs, notify });
  const [detail, setDetail] = useState<RollingNote | null>(null);
  const { profile, openProfile, profileAction } = useAuthorProfile({ state, dialogs, notify });
  const report = useNoteReport({ state, dialogs, detail, notify });

  function openDetail(note: RollingNote) {
    setDetail(note);
    dialogs.openDialog('note');
  }

  function openAuthorPaper() {
    const friend = authorFriend(detail?.author, state.owner);
    if (!friend) return;
    dialogs.closeDialog('note');
    navigation.loadPaper(friend.id, 'push');
  }

  function tap(note: RollingNote, target: Element) {
    if (target.closest('[data-handle="note-remove"]')) {
      remove(note);
      state.select(null);
      return;
    }
    if (target.closest('[data-author-link]')) {
      openProfile(note.author);
      return;
    }
    const own = note.author === state.userName;
    if ((own || state.access.mine) && state.selected !== note.id) {
      state.select(note);
      return;
    }
    openDetail(note);
  }

  return {
    detail,
    profile,
    remove,
    recolor,
    tap,
    openProfile,
    profileAction,
    openAuthorPaper,
    ...report,
  };
}

export type NoteActions = ReturnType<typeof useNoteActions>;
