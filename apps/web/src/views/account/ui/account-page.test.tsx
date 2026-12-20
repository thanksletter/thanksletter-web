import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AccountPage } from './account-page';

type Session = { signedIn: boolean; name: string; suspended: boolean; userSeq?: number };

const mocks = vi.hoisted(() => ({
  session: null as Session | null,
  listeners: new Set<() => void>(),
  mounts: 0,
}));

vi.mock('@/entities/user', async () => {
  const { useSyncExternalStore } = await import('react');
  return {
    useDemoSession: () =>
      useSyncExternalStore(
        (listener) => {
          mocks.listeners.add(listener);
          return () => mocks.listeners.delete(listener);
        },
        () => mocks.session,
      ),
  };
});
vi.mock('@/widgets/app-shell', () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Topbar: () => null,
}));
vi.mock('./account-content', async () => {
  const { useState } = await import('react');
  return {
    AccountContent: () => {
      const [mount] = useState(() => ++mocks.mounts);
      return <p>{`화면 ${mount}`}</p>;
    },
  };
});

describe('AccountPage', () => {
  afterEach(cleanup);

  it('다른 탭에서 계정이 바뀌면 내 정보 화면을 새 계정으로 다시 표시한다', () => {
    mocks.session = { signedIn: true, name: '지민', suspended: false, userSeq: 1 };
    render(<AccountPage />);
    expect(screen.getByText('화면 1')).toBeTruthy();

    act(() => {
      mocks.session = { signedIn: true, name: '민서', suspended: false, userSeq: 2 };
      mocks.listeners.forEach((listener) => listener());
    });

    expect(screen.getByText('화면 2')).toBeTruthy();
  });

  it('같은 계정의 세션 정보만 바뀌면 화면을 유지한다', () => {
    mocks.mounts = 0;
    mocks.session = { signedIn: true, name: '민서', suspended: false, userSeq: 2 };
    render(<AccountPage />);

    act(() => {
      mocks.session = { signedIn: true, name: '새 이름', suspended: false, userSeq: 2 };
      mocks.listeners.forEach((listener) => listener());
    });

    expect(screen.getByText('화면 1')).toBeTruthy();
  });

  it('로그아웃되면 로그인한 계정의 화면을 그대로 두지 않는다', () => {
    mocks.mounts = 0;
    mocks.session = { signedIn: true, name: '민서', suspended: false, userSeq: 2 };
    render(<AccountPage />);

    act(() => {
      mocks.session = null;
      mocks.listeners.forEach((listener) => listener());
    });

    expect(screen.getByText('화면 2')).toBeTruthy();
  });
});
