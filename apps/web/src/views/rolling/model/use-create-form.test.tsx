import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useCreateForm } from './use-create-form';

const mocks = vi.hoisted(() => ({ mutateAsync: vi.fn(), isPending: false }));

vi.mock('@/entities/friend', () => ({ readFriends: () => ({ friends: [] }) }));
vi.mock('@/entities/rolling-paper', () => ({
  DEFAULT_BG: { paint: 'cream', pattern: 'dots' },
  sendInvite: vi.fn(),
}));
vi.mock('@/features/create-rolling-paper', () => ({
  useCreateRollingPaper: () => ({
    mutateAsync: mocks.mutateAsync,
    isPending: mocks.isPending,
  }),
}));

function setup() {
  const deps = {
    dialogs: { openDialog: vi.fn(), closeDialog: vi.fn() },
    menus: { setPaperMenu: vi.fn() },
    navigation: { loadPaper: vi.fn() },
    notify: vi.fn(),
  } as unknown as Parameters<typeof useCreateForm>[0];
  return renderHook(() => useCreateForm(deps));
}

describe('useCreateForm', () => {
  beforeEach(() => {
    mocks.mutateAsync.mockReset();
    mocks.isPending = false;
  });

  it('생성 중에 만들기를 다시 눌러도 한 번만 요청한다', async () => {
    let finish: (value: unknown) => void = () => undefined;
    mocks.mutateAsync.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { result } = setup();
    act(() => result.current.setName('개발팀'));

    act(() => result.current.submit());
    act(() => result.current.submit());
    await act(async () => {
      finish({ groupId: 'paper00001', message: '' });
      await Promise.resolve();
    });

    expect(mocks.mutateAsync).toHaveBeenCalledTimes(1);
  });

  it('생성 중에는 만들기 버튼을 비활성화하도록 알린다', () => {
    mocks.isPending = true;

    expect(setup().result.current.creating).toBe(true);
  });
});
