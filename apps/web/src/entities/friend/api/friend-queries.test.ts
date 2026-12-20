import { describe, expect, it } from 'vitest';

import { noteRecipientsQuery } from './friend-queries';

describe('noteRecipientsQuery', () => {
  it('받는 사람 목록을 열 때마다 최신 친구 목록을 조회한다', () => {
    expect(noteRecipientsQuery(3).staleTime).toBe(0);
  });
});
