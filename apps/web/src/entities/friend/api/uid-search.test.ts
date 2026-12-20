import { HTTPError } from '@thanksletter/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { findUserByUid } from './uid-search';

vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn() } }));

const respond = (data: unknown) =>
  ({ json: () => Promise.resolve({ code: 200, message: '', data }) }) as unknown as ReturnType<
    typeof http.get
  >;

const fail = (status: number) =>
  ({
    json: () =>
      Promise.reject(
        new HTTPError(
          new Response(null, { status }),
          new Request('https://api.test/api/users/uids/AB12CD'),
          {} as ConstructorParameters<typeof HTTPError>[2],
        ),
      ),
  }) as unknown as ReturnType<typeof http.get>;

describe('findUserByUid', () => {
  beforeEach(() => vi.mocked(http.get).mockReset());

  it('UID로 찾은 사람의 회원 번호와 닉네임을 돌려준다', async () => {
    vi.mocked(http.get).mockReturnValue(respond({ userSeq: 7, nickname: '민서' }));

    await expect(findUserByUid('AB12CD')).resolves.toEqual({ userSeq: '7', name: '민서' });
    expect(http.get).toHaveBeenCalledWith('/api/users/uids/AB12CD');
  });

  it('UID에 해당하는 사람이 없으면 null을 돌려준다', async () => {
    vi.mocked(http.get).mockReturnValue(fail(404));

    await expect(findUserByUid('AB12CD')).resolves.toBeNull();
  });

  it('그 밖의 오류는 그대로 던진다', async () => {
    vi.mocked(http.get).mockReturnValue(fail(500));

    await expect(findUserByUid('AB12CD')).rejects.toBeInstanceOf(HTTPError);
  });
});
