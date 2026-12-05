import { useState } from 'react';

import { type RollingNote } from '@/entities/rolling-paper';
import { composeNote, saveNotes } from '@/features/write-note';

import { type NoteSize, type NoteStyle, WELCOME_KEY } from './constants';
import { draftStart } from './draft-start';
import { editorBox, type EditorPoint, nudgeEditor, showEditor } from './editor-camera';
import { type PaperCamera } from './paper-camera';
import { readFlag } from './paper-texts';
import { type DraftBox, useEditorDraft } from './use-editor-draft';
import { useEditorRefs } from './use-editor-refs';
import { useNoteFields } from './use-note-fields';
import type { PaperState } from './use-paper-state';
import { useScreenResize } from './use-screen-resize';

export type EditorSession = DraftBox & { key: number; editing: RollingNote | null; tilt: number };

export function useNoteEditor(
  camera: PaperCamera,
  state: PaperState,
  notify: (text: string) => void,
) {
  const [session, setSession] = useState<EditorSession | null>(null);
  const fields = useNoteFields();
  const { text, setText, color, setColor, style, setStyle, size, setSize } = fields;
  const { noteRef, textRef, bindNote, bindText, focusText } = useEditorRefs();
  const draft = useEditorDraft({
    camera,
    noteRef,
    textRef,
    onSettle: (box) => setSession((current) => (current ? { ...current, ...box } : current)),
  });

  function open(
    point: EditorPoint,
    note: RollingNote | null = null,
    client: EditorPoint | null = null,
  ) {
    state.setSelectBar(false);
    const box = draftStart(point, note);
    draft.reset(box);
    setSession({ ...box, key: Date.now(), editing: note, tilt: note?.tilt ?? 0 });
    state.setWelcome(false);
    setText(note?.text ?? '');
    setColor(note?.color ?? color);
    setStyle((note?.style as NoteStyle | undefined) ?? style);
    setSize((note?.size as NoteSize | undefined) ?? size);
    showEditor(camera, draft.draft.current, client, editorBox(camera));
  }

  function end() {
    draft.stop();
    setSession(null);
  }

  function close() {
    end();
    state.setWelcome(state.notes.length === 0 && !readFlag(WELCOME_KEY));
  }

  function save() {
    const body = text.trim();
    if (!body || !session) return;
    const box = draft.draft.current;
    const editing = session.editing;
    const { savedId, next, message } = composeNote({
      paper: state.paper,
      editing,
      fields: { ...box, text: body, color, style, size },
    });
    notify(message);
    end();
    saveNotes(state.owner, next);
    state.commit(next);
    state.select(next.find((note) => note.id === savedId) ?? null);
  }

  useScreenResize(() => {
    if (session && !session.editing && !text) {
      nudgeEditor(camera, draft.draft.current, editorBox(camera));
    }
  });

  return {
    session,
    ...fields,
    bindNote,
    bindText,
    focusText,
    startDrag: draft.startDrag,
    startResize: draft.startResize,
    open,
    close,
    save,
  };
}

export type NoteEditor = ReturnType<typeof useNoteEditor>;
