import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { hasSavedFriends, readBlocked, readFriends, saveFriends } from '@/entities/friend';
import { isSignedIn, logoutSession, saveUser } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import { useLogout } from './use-logout';

const push = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show: vi.fn(), hide: vi.fn() }) }));
vi.mock('@/entities/user', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  logoutSession: vi.fn(),
}));

describe('useLogout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('로그아웃하면 로그인 상태, 친구 정보, 차단 목록과 조회 결과를 삭제한다', async () => {
    vi.mocked(logoutSession).mockResolvedValue();
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client }, children);
    saveUser('지민', 1);
    saveFriends(readFriends());
    localStorage.setItem('thanksletter.demo.blocked', JSON.stringify([{ id: '8', name: '민준' }]));
    client.setQueryData(['rolling-papers', 'list'], []);
    const { result } = renderHook(() => useLogout(), { wrapper });

    result.current.logout();

    await waitFor(() => expect(push).toHaveBeenCalledWith(routes.home));
    expect(isSignedIn()).toBe(false);
    expect(hasSavedFriends()).toBe(false);
    expect(readBlocked()).toEqual([]);
    expect(client.getQueryCache().getAll()).toHaveLength(0);
  });
});
