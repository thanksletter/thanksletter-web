import { renderHook } from '@testing-library/react';
import { HTTPError } from '@thanksletter/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Friend } from '@/entities/friend';
import { fetchFriendShareToken } from '@/entities/rolling-paper';

import { useFriendShortcuts } from './use-friend-shortcuts';

const push = vi.fn();
const show = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/features/start-writing', () => ({ useWriteTo: () => vi.fn() }));
vi.mock('@/entities/rolling-paper', () => ({ fetchFriendShareToken: vi.fn() }));

const friend = { id: '13', uid: '13', name: '지민', tone: 2 } as Friend;

const shortcuts = () => renderHook(() => useFriendShortcuts()).result.current;

describe('useFriendShortcuts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('친구의 개인 롤링 페이퍼 공유 토큰으로 이동한다', async () => {
    vi.mocked(fetchFriendShareToken).mockResolvedValue('token-1');

    await shortcuts().paper(friend);

    expect(fetchFriendShareToken).toHaveBeenCalledWith('13');
    expect(push).toHaveBeenCalledWith('/rolling?link=token-1');
  });

  it('롤링 페이퍼를 찾을 수 없으면 이동하지 않고 안내한다', async () => {
    vi.mocked(fetchFriendShareToken).mockRejectedValue(
      new HTTPError(
        new Response(null, { status: 404 }),
        new Request('http://localhost/api'),
        {} as never,
      ),
    );

    await shortcuts().paper(friend);

    expect(push).not.toHaveBeenCalled();
    expect(show).toHaveBeenCalledWith('지민 님의 롤링 페이퍼를 확인할 수 없어요.');
  });

  it('공유 토큰이 비어 있으면 이동하지 않고 안내한다', async () => {
    vi.mocked(fetchFriendShareToken).mockResolvedValue('');

    await shortcuts().paper(friend);

    expect(push).not.toHaveBeenCalled();
    expect(show).toHaveBeenCalledWith('지민 님의 롤링 페이퍼를 확인할 수 없어요.');
  });

  it('요청 중에 다시 누르면 한 번만 요청한다', async () => {
    let resolve: (token: string) => void = () => undefined;
    vi.mocked(fetchFriendShareToken).mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const { paper } = shortcuts();

    const first = paper(friend);
    const second = paper(friend);
    resolve('token-1');
    await Promise.all([first, second]);

    expect(fetchFriendShareToken).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledTimes(1);
  });
});
