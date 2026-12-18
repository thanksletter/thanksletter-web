import { readErrorMessage } from '@thanksletter/api';
import { useCallback, useState } from 'react';

import { type RollingNote } from '@/entities/rolling-paper';
import { useSaveNote } from '@/features/write-note';

import { type NoteSize, type NoteStyle, WELCOME_KEY } from './constants';
import { draftStart } from './draft-start';
import { editorBox, type EditorPoint, nudgeEditor, showEditor } from './editor-camera';
import { useEditorBar } from './editor-keyboard';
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
  const saveNote = useSaveNote();
  const fields = useNoteFields();
  const { text, setText, color, setColor, style, setStyle, size, setSize } = fields;
  const { noteRef, textRef, bindNote, bindText, focusText } = useEditorRefs();
  const viewportTop = useCallback(() => camera.rect().top, [camera]);
  const { bindBar, syncBar, space } = useEditorBar(viewportTop);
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
    showEditor(camera, draft.draft.current, client, editorBox(camera), space());
  }

  function end() {
    draft.stop();
    syncBar(false);
    setSession(null);
  }

  function close() {
    end();
    state.setWelcome(state.notes.length === 0 && !readFlag(WELCOME_KEY));
  }

  async function save() {
    const body = text.trim();
    const paper = state.stored;
    if (!body || !session || !paper) return;
    const owner = state.owner;
    const editing = session.editing;
    const fields = { ...draft.draft.current, text: body, color, style, size };
    end();
    let saved: Awaited<ReturnType<typeof saveNote.mutateAsync>>;
    try {
      saved = await saveNote.mutateAsync({ paper, editing, fields });
    } catch (error) {
      notify(readErrorMessage(error));
      return;
    }
    const { note, message } = saved;
    state.syncNotes(paper.key);
    notify(message);
    if (state.owner === owner) state.select(note);
  }

  useScreenResize(
    () => {
      const moved = syncBar(Boolean(session));
      if (!session) return;
      if (moved || (!session.editing && !text)) {
        nudgeEditor(camera, draft.draft.current, editorBox(camera), space());
      }
    },
    () => syncBar(Boolean(session)),
  );

  return {
    session,
    bindBar,
    ...fields,
    bindNote,
    bindText,
    focusText,
    startDrag: draft.startDrag,
    startResize: draft.startResize,
    open,
    close,
    save: () => void save(),
  };
}

export type NoteEditor = ReturnType<typeof useNoteEditor>;
