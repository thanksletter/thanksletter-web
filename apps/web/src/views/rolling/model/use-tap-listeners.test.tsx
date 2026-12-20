import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { NoteActions } from './use-note-actions';
import type { NoteEditor } from './use-note-editor';
import type { PaperCameraApi } from './use-paper-camera';
import type { PaperState } from './use-paper-state';
import { useTapListeners } from './use-tap-listeners';

function setup(text: string, editing: boolean) {
  const viewport = document.createElement('div');
  const note = document.createElement('div');
  note.dataset.ref = 'editor-note';
  viewport.append(note);
  const editor = { session: editing ? {} : null, text, open: vi.fn() };
  renderHook(() =>
    useTapListeners({
      cameraApi: {
        camera: { toPaper: (x: number, y: number) => ({ x, y }) },
        getViewport: () => viewport,
      } as unknown as PaperCameraApi,
      state: { notes: [], setCoach: vi.fn() } as unknown as PaperState,
      editor: editor as unknown as NoteEditor,
      actions: {} as NoteActions,
      tappedNote: { current: false },
    }),
  );
  const doubleClick = (element: Element) =>
    element.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  return { viewport, note, editor, doubleClick };
}

describe('useTapListeners', () => {
  it('도화지를 더블클릭하면 작성창을 연다', () => {
    const { viewport, editor, doubleClick } = setup('', false);

    doubleClick(viewport);

    expect(editor.open).toHaveBeenCalledTimes(1);
  });

  it('작성 중인 본문을 더블클릭해도 작성창을 새로 열지 않는다', () => {
    const { note, editor, doubleClick } = setup('', true);

    doubleClick(note);

    expect(editor.open).not.toHaveBeenCalled();
  });

  it('작성한 내용이 있으면 도화지를 더블클릭해도 작성창을 새로 열지 않는다', () => {
    const { viewport, editor, doubleClick } = setup('고마워요', true);

    doubleClick(viewport);

    expect(editor.open).not.toHaveBeenCalled();
  });
});
