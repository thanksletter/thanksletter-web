import { type RefObject, useEffect, useEffectEvent } from 'react';

import { COACH_KEY } from './constants';
import { writeFlag } from './paper-texts';
import type { NoteActions } from './use-note-actions';
import type { NoteEditor } from './use-note-editor';
import type { PaperCameraApi } from './use-paper-camera';
import type { PaperState } from './use-paper-state';
import { findNoteOf } from './viewport-gesture';

type TapDeps = {
  cameraApi: PaperCameraApi;
  state: PaperState;
  editor: NoteEditor;
  actions: NoteActions;
  tappedNote: RefObject<boolean>;
};

export function useTapListeners({ cameraApi, state, editor, actions, tappedNote }: TapDeps) {
  const { camera, getViewport } = cameraApi;

  const onClick = useEffectEvent((event: MouseEvent) => {
    if (event.detail !== 0) return;
    const target = event.target as Element;
    const note = findNoteOf(state.notes, target.closest('[data-id]'));
    if (note) actions.tap(note, target);
  });

  const onDoubleClick = useEffectEvent((event: MouseEvent) => {
    const target = event.target as Element;
    if (
      tappedNote.current ||
      (editor.session && editor.text.trim()) ||
      target.closest("[data-id], [data-ref='editor-note'], [data-ref='zoom'], [data-ref='welcome']")
    ) {
      return;
    }
    writeFlag(COACH_KEY);
    state.setCoach(false);
    const client = { x: event.clientX, y: event.clientY };
    editor.open(camera.toPaper(client.x, client.y), null, client);
  });

  useEffect(() => {
    const viewport = getViewport();
    if (!viewport) return;
    const click = (event: MouseEvent) => onClick(event);
    const doubleClick = (event: MouseEvent) => onDoubleClick(event);
    viewport.addEventListener('click', click);
    viewport.addEventListener('dblclick', doubleClick);
    return () => {
      viewport.removeEventListener('click', click);
      viewport.removeEventListener('dblclick', doubleClick);
    };
  }, [getViewport]);
}
