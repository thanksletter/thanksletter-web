import { readErrorMessage } from '@thanksletter/api';
import { useCallback, useEffect, useRef, useState } from 'react';

import { type RollingNote } from '@/entities/rolling-paper';
import { useSaveNote } from '@/features/write-note';

import { type NoteSize, type NoteStyle } from './constants';
import { draftStart } from './draft-start';
import { editorBox, type EditorPoint, nudgeEditor, showEditor } from './editor-camera';
import { useEditorBar } from './editor-keyboard';
import { clearNoteDraft, readNoteDraft, saveNoteDraft } from './note-draft';
import { type PaperCamera } from './paper-camera';
import { isGuideSeen, markGuideSeen, sharePromptOf } from './paper-guide';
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
  const openKey = useRef<number | null>(null);
  const saving = useRef(false);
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

  const paperId = state.stored?.paperId;

  useEffect(() => {
    if (!session || !paperId) return;
    if (!text.trim()) {
      clearNoteDraft();
      return;
    }
    const { x, y, width, height, tilt, editing } = session;
    const box = { x, y, width, height };
    saveNoteDraft(paperId, { noteId: editing?.id ?? null, box, tilt, text, color, style, size });
  }, [session, paperId, text, color, style, size]);

  function start(box: DraftBox, editing: RollingNote | null, tilt: number) {
    const key = Date.now();
    openKey.current = key;
    setSession({ ...box, key, editing, tilt });
    if (state.welcome) markGuideSeen('WELCOME', state.profile);
    state.setWelcome(false);
  }

  function restore() {
    const saved = session || !paperId ? null : readNoteDraft(paperId);
    if (!saved) return;
    const editing = state.notes.find((note) => note.id === saved.noteId) ?? null;
    draft.reset(saved.box);
    start(saved.box, editing, saved.tilt);
    setText(saved.text);
    setColor(saved.color);
    setStyle(saved.style);
    setSize(saved.size);
    showEditor(camera, draft.draft.current, null, editorBox(camera), space());
  }

  function open(
    point: EditorPoint,
    note: RollingNote | null = null,
    client: EditorPoint | null = null,
  ) {
    state.setSelectBar(false);
    const box = draftStart(point, note);
    draft.reset(box);
    start(box, note, note?.tilt ?? 0);
    setText(note?.text ?? '');
    setColor(note?.color ?? color);
    setStyle((note?.style as NoteStyle | undefined) ?? style);
    setSize((note?.size as NoteSize | undefined) ?? size);
    showEditor(camera, draft.draft.current, client, editorBox(camera), space());
  }

  function end() {
    if (session) clearNoteDraft();
    openKey.current = null;
    draft.stop();
    syncBar(false);
    setSession(null);
  }

  function close() {
    end();
    state.setWelcome(state.notes.length === 0 && !isGuideSeen('WELCOME', state.profile));
  }

  async function save() {
    const body = text.trim();
    const paper = state.stored;
    if (!body || !session || !paper || saving.current) return;
    const owner = state.owner;
    const { key, editing } = session;
    const fields = { ...draft.draft.current, text: body, color, style, size };
    const prompt = sharePromptOf({
      paper,
      notes: state.notes,
      editing: editing !== null,
      profile: state.profile,
    });
    saving.current = true;
    let saved: Awaited<ReturnType<typeof saveNote.mutateAsync>>;
    try {
      saved = await saveNote.mutateAsync({ paper, editing, fields });
    } catch (error) {
      notify(readErrorMessage(error));
      return;
    } finally {
      saving.current = false;
    }
    const { note, message } = saved;
    const replaced = openKey.current !== null && openKey.current !== key;
    if (openKey.current === key) end();
    state.syncNotes(paper.key);
    notify(message);
    if (state.owner === owner && !replaced) state.select(note);
    if (prompt) state.setSharePrompt(prompt);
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
    saving: saveNote.isPending,
    bindBar,
    ...fields,
    bindNote,
    bindText,
    focusText,
    startDrag: saveNote.isPending ? undefined : draft.startDrag,
    startResize: saveNote.isPending ? undefined : draft.startResize,
    open,
    restore,
    close,
    save: () => void save(),
  };
}

export type NoteEditor = ReturnType<typeof useNoteEditor>;
