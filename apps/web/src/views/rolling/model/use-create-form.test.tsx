import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useCreateForm } from './use-create-form';

const mocks = vi.hoisted(() => ({
  createGroup: vi.fn(),
  createPersonal: vi.fn(),
  sendInvite: vi.fn(),
}));

vi.mock('@/features/create-rolling-paper', () => ({
  useCreateRollingPaper: () => ({ mutateAsync: mocks.createGroup, isPending: false }),
  useCreatePersonalPaper: () => ({ mutateAsync: mocks.createPersonal, isPending: false }),
}));

vi.mock('@/entities/friend', () => ({
  readFriends: () => ({ friends: [] }),
}));

vi.mock('@/entities/rolling-paper', () => ({
  DEFAULT_BG: { paint: 'sky', pattern: 'dots' },
  MINE: 'mine',
  sendInvite: mocks.sendInvite,
}));

type Deps = Parameters<typeof useCreateForm>[0];

function createDeps(papers: { key: string }[]) {
  return {
    state: { papers },
    dialogs: { openDialog: vi.fn(), closeDialog: vi.fn() },
    menus: { setPaperMenu: vi.fn() },
    navigation: { loadPaper: vi.fn() },
    notify: vi.fn(),
  };
}

function renderForm(papers: { key: string }[]) {
  const deps = createDeps(papers);
  const view = renderHook(() => useCreateForm(deps as unknown as Deps));
  act(() => view.result.current.open());
  return { deps, view };
}

async function submit(view: ReturnType<typeof renderForm>['view']) {
  await act(async () => {
    view.result.current.submit();
    await Promise.resolve();
  });
}

describe('롤링 페이퍼 만들기 입력', () => {
  beforeEach(() => {
    mocks.createGroup.mockReset();
    mocks.createPersonal.mockReset();
    mocks.sendInvite.mockReset();
  });

  it('나에게 받기 롤링 페이퍼가 없으면 만들기 버튼을 누를 수 있다', () => {
    const { view } = renderForm([]);

    expect(view.result.current.kind).toBe('solo');
    expect(view.result.current.exists).toBe(false);
    expect(view.result.current.canCreate).toBe(true);
  });

  it('나에게 받기 롤링 페이퍼가 이미 있으면 만들기 버튼을 누를 수 없다', () => {
    const { view } = renderForm([{ key: 'mine' }]);

    expect(view.result.current.exists).toBe(true);
    expect(view.result.current.canCreate).toBe(false);
  });

  it('나에게 받기 롤링 페이퍼를 만들면 창을 닫고 내 롤링 페이퍼로 이동한다', async () => {
    mocks.createPersonal.mockResolvedValue({ message: '만들었어요' });
    const { deps, view } = renderForm([]);

    await submit(view);

    expect(mocks.createPersonal).toHaveBeenCalledWith({ paint: 'sky', pattern: 'dots' });
    expect(deps.dialogs.closeDialog).toHaveBeenCalledWith('group');
    expect(deps.navigation.loadPaper).toHaveBeenCalledWith('mine', 'push');
    expect(deps.notify).toHaveBeenCalledWith('만들었어요');
  });

  it('나에게 받기 롤링 페이퍼를 만들지 못하면 오류를 알리고 창을 유지한다', async () => {
    mocks.createPersonal.mockRejectedValue(new Error('failed'));
    const { deps, view } = renderForm([]);

    await submit(view);

    expect(deps.notify).toHaveBeenCalledTimes(1);
    expect(deps.dialogs.closeDialog).not.toHaveBeenCalled();
    expect(deps.navigation.loadPaper).not.toHaveBeenCalled();
  });

  it('함께 쓰기는 이름을 입력해야 만들 수 있고 고른 친구에게 초대를 보낸다', async () => {
    mocks.createGroup.mockResolvedValue({ groupId: 'group00001', message: '만들었어요' });
    const { deps, view } = renderForm([]);
    act(() => view.result.current.setKind('group'));
    expect(view.result.current.canCreate).toBe(false);

    act(() => {
      view.result.current.setName('생일');
      view.result.current.togglePick('jimin', true);
    });
    await submit(view);

    expect(mocks.sendInvite).toHaveBeenCalledWith('group00001', 'jimin');
    expect(deps.navigation.loadPaper).toHaveBeenCalledWith('group00001', 'push');
    expect(deps.notify).toHaveBeenCalledWith(
      '생일 롤링 페이퍼를 만들었어요. 친구 1명에게 초대를 보냈어요.',
    );
  });
});
