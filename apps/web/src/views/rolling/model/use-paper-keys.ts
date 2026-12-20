import { useEffect, useEffectEvent } from 'react';

import { ZOOM_STEP } from './constants';
import type { NoteActions } from './use-note-actions';
import type { NoteEditor } from './use-note-editor';
import type { PaperCameraApi } from './use-paper-camera';
import type { PaperMenus } from './use-paper-menus';
import type { PaperState } from './use-paper-state';

type KeyDeps = {
  cameraApi: PaperCameraApi;
  state: PaperState;
  editor: NoteEditor;
  menus: PaperMenus;
  actions: NoteActions;
};

const ZOOM_KEYS: Record<string, number> = { '=': ZOOM_STEP, '+': ZOOM_STEP, '-': 1 / ZOOM_STEP };
const OPEN_DIALOG = 'dialog[open]';
const TYPING = 'input, textarea, [contenteditable]';

export function usePaperKeys({ cameraApi, state, editor, menus, actions }: KeyDeps) {
  const { camera, fit } = cameraApi;

  function zoomKeys(event: KeyboardEvent) {
    const factor = ZOOM_KEYS[event.key];
    if (factor) {
      event.preventDefault();
      camera.zoomCenter(factor);
      return true;
    }
    if (event.key === '0') {
      event.preventDefault();
      fit(state.notes);
      return true;
    }
    return false;
  }

  function deleteSelected(event: KeyboardEvent, typing: boolean) {
    if (typing || editor.session) return;
    const note = state.notes.find((item) => item.id === state.selected);
    if (!note || !(note.author === state.userName || state.access.owner)) return;
    event.preventDefault();
    actions.remove(note);
    state.select(null);
  }

  function escape() {
    if (menus.paperMenu) {
      menus.setPaperMenu(false);
    } else if (menus.membersMenu) {
      menus.setMembersMenu(false);
      menus.focusMembersButton();
    } else if (editor.session) {
      editor.close();
    } else if (state.selected) {
      state.select(null);
    }
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (document.querySelector(OPEN_DIALOG)) return;
    if (event.metaKey || event.ctrlKey) {
      zoomKeys(event);
      return;
    }
    const typing = Boolean((event.target as Element).closest(TYPING));
    if (!typing && !event.altKey && zoomKeys(event)) return;
    if (event.key === 'Delete' || event.key === 'Backspace') {
      deleteSelected(event, typing);
      return;
    }
    if (event.key === 'Escape') escape();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, []);
}
