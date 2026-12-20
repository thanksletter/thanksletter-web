import { beforeEach, expect, it, vi } from 'vitest';

import { readBlocked } from '@/entities/friend';
import { clearUser, saveUser } from '@/entities/user';
import { http } from '@/shared/api/api-client';

import { blockNoteAuthor } from './block-user';

vi.mock('@/shared/api/api-client', () => ({ http: { post: vi.fn() } }));

beforeEach(() => {
  localStorage.clear();
  saveUser('가람', 1);
  vi.mocked(http.post).mockResolvedValue(undefined as never);
});

it('작성자를 차단하면 차단 목록에 추가한다', async () => {
  await blockNoteAuthor(9, '하늘');

  expect(readBlocked()).toMatchObject([{ id: '9', name: '하늘' }]);
});

it('차단 응답이 오기 전에 회원이 바뀌면 새 회원의 차단 목록에 추가하지 않는다', async () => {
  vi.mocked(http.post).mockImplementation(() => {
    clearUser();
    saveUser('나래', 2);
    return Promise.resolve() as never;
  });

  await blockNoteAuthor(9, '하늘');

  expect(readBlocked()).toEqual([]);
});
