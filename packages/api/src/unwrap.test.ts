import { describe, expect, it } from 'vitest';

import { EmptyResponseError, unwrap } from './unwrap';

describe('unwrap', () => {
  it('data를 꺼내 돌려준다', async () => {
    await expect(unwrap(Promise.resolve({ data: { id: 1 } }))).resolves.toEqual({ id: 1 });
  });

  it('data가 없으면 EmptyResponseError를 던진다', async () => {
    await expect(unwrap(Promise.resolve({}))).rejects.toBeInstanceOf(EmptyResponseError);
  });
});
