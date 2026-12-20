import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveUser } from '@/entities/user';
import { http } from '@/shared/api/api-client';

import { useFriendAdd } from './use-friend-add';

const TOKEN = 'Ab3dE5gH7jK9mN1pQ3sT5vW7yZ9bC1dF';

const issued = () =>
  ({
    json: () => Promise.resolve({ data: { token: TOKEN, shortUrl: '' } }),
  }) as unknown as ReturnType<typeof http.post>;

const failed = () =>
  ({ json: () => Promise.reject(new Error('발급 실패')) }) as unknown as ReturnType<
    typeof http.post
  >;

function setup() {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useFriendAdd(), { wrapper }).result;
}

describe('친구 추가 창의 초대 링크', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('지민', 3);
    vi.spyOn(http, 'post').mockReset().mockImplementation(issued);
  });

  it('창을 열 때만 초대 링크를 발급한다', async () => {
    const result = setup();
    expect(http.post).not.toHaveBeenCalled();

    act(() => result.current.show());

    await waitFor(() => expect(result.current.code).toBe(TOKEN));
    expect(result.current.invite.url).toContain(TOKEN);
    act(() => result.current.close());
    act(() => result.current.show());
    expect(http.post).toHaveBeenCalledTimes(1);
  });

  it('발급에 실패하면 실패를 알리고 다시 시도한다', async () => {
    vi.mocked(http.post).mockImplementationOnce(failed);
    const result = setup();
    act(() => result.current.show());
    await waitFor(() => expect(result.current.inviteFailed).toBe(true));
    expect(result.current.code).toBeNull();

    act(() => result.current.retryInvite());

    await waitFor(() => expect(result.current.code).toBe(TOKEN));
  });
});
