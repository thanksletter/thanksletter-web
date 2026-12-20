import { fireEvent, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { usePaperKeys } from './use-paper-keys';

const remove = vi.fn();

function mount() {
  const note = { id: 'note', author: '가람', mine: true };
  const deps = {
    cameraApi: { camera: { zoomCenter: vi.fn() }, fit: vi.fn(), getViewport: () => null },
    state: {
      notes: [note],
      selected: 'note',
      userName: '가람',
      access: { owner: false },
      select: vi.fn(),
    },
    editor: { session: null },
    menus: {},
    actions: { remove },
  } as unknown as Parameters<typeof usePaperKeys>[0];
  renderHook(() => usePaperKeys(deps));
}

function mountEditor(session: object | null, stored: object | null = { paperId: 'paper00001' }) {
  const viewport = document.createElement('div');
  document.body.append(viewport);
  const open = vi.fn();
  const close = vi.fn();
  const deps = {
    cameraApi: {
      camera: {
        rect: () => new DOMRect(0, 0, 100, 80),
        toPaper: (x: number, y: number) => ({ x, y }),
      },
      getViewport: () => viewport,
    },
    state: { notes: [], selected: null, access: {}, stored, setCoach: vi.fn() },
    editor: { session, open, close },
    menus: {},
    actions: {},
  } as unknown as Parameters<typeof usePaperKeys>[0];
  renderHook(() => usePaperKeys(deps));
  return { viewport, open, close };
}

describe('usePaperKeys', () => {
  beforeEach(() => {
    remove.mockClear();
    document.body.replaceChildren();
  });

  it('선택한 포스트잇을 Delete 키로 삭제한다', () => {
    mount();

    fireEvent.keyDown(document.body, { key: 'Delete' });

    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('설정 창이 열려 있으면 Delete 키로 포스트잇을 삭제하지 않는다', () => {
    mount();
    const dialog = document.createElement('dialog');
    dialog.setAttribute('open', '');
    document.body.append(dialog);

    fireEvent.keyDown(dialog, { key: 'Delete' });

    expect(remove).not.toHaveBeenCalled();
  });

  it('한글을 조합하는 중에는 Esc 키로 작성창을 닫지 않는다', () => {
    const { close } = mountEditor({ key: 1 });

    fireEvent.keyDown(document.body, { key: 'Escape', isComposing: true });
    expect(close).not.toHaveBeenCalled();

    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('도화지에서 Enter 키를 누르면 화면 가운데에 작성창을 연다', () => {
    const { open, viewport } = mountEditor(null);

    fireEvent.keyDown(viewport, { key: 'Enter' });

    expect(open).toHaveBeenCalledWith({ x: 50, y: 40 }, null, { x: 50, y: 40 });
  });

  it('도화지 안의 버튼에서 Enter 키를 누르면 작성창을 열지 않는다', () => {
    const { open, viewport } = mountEditor(null);
    const button = document.createElement('button');
    viewport.append(button);

    fireEvent.keyDown(button, { key: 'Enter' });

    expect(open).not.toHaveBeenCalled();
  });

  it('열 수 있는 롤링 페이퍼가 없으면 Enter 키로 작성창을 열지 않는다', () => {
    const { open, viewport } = mountEditor(null, null);

    fireEvent.keyDown(viewport, { key: 'Enter' });

    expect(open).not.toHaveBeenCalled();
  });
});
