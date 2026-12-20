import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type FriendRequest, readFriends, saveFriends, syncFriends } from '@/entities/friend';
import { http } from '@/shared/api/api-client';

import { useAnswerRequest } from './use-answer-request';

const show = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));

const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(QueryClientProvider, { client: new QueryClient() }, children);

const requestIds = () => readFriends().requests.map((item) => item.id);

describe('친구 요청 거절을 되돌릴 수 있는 동안의 동기화', () => {
  beforeEach(() => {
    show.mockReset();
    localStorage.clear();
    const request = { id: '7', name: '가람', uid: '17', tone: 1 } as FriendRequest;
    saveFriends({ friends: [], sent: [], requests: [request], invite: '' });
    vi.spyOn(http, 'get').mockImplementation(((path: string) => ({
      json: () =>
        Promise.resolve({
          data: path.endsWith('/received')
            ? [{ friendRequestSeq: 7, userSeq: 17, nickname: '가람' }]
            : [],
        }),
    })) as unknown as typeof http.get);
  });

  it('동기화해도 거절한 요청이 다시 나타나지 않고 되돌리면 복원한다', async () => {
    const { result } = renderHook(
      () => useAnswerRequest({ notify: vi.fn(), onRequestsEmpty: vi.fn() }),
      { wrapper },
    );
    const [target] = readFriends().requests;
    act(() => result.current.reject(target));

    await syncFriends(3);
    expect(requestIds()).toEqual([]);

    const undo = show.mock.calls[0]?.[2] as () => void;
    undo();
    await syncFriends(3);
    expect(requestIds()).toEqual(['7']);
  });
});
