import { fireEvent, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { usePaperKeys } from './use-paper-keys';

const remove = vi.fn();

function mount() {
  const note = { id: 'note', author: '가람', mine: true };
  const deps = {
    cameraApi: { camera: { zoomCenter: vi.fn() }, fit: vi.fn() },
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
});
