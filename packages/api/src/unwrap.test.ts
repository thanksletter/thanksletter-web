import { describe, expect, it } from 'vitest';

import { EmptyResponseError, readData, unwrap } from './unwrap';

describe('unwrap', () => {
  it('서버 응답의 data를 꺼내 돌려준다', async () => {
    const payload = { code: 200, message: '성공', data: { id: 1 } };
    await expect(unwrap(Promise.resolve({ data: payload }))).resolves.toEqual({ id: 1 });
  });

  it('응답 본문이 없으면 EmptyResponseError를 던진다', async () => {
    await expect(unwrap(Promise.resolve({}))).rejects.toBeInstanceOf(EmptyResponseError);
  });

  it('data가 null이면 EmptyResponseError를 던진다', async () => {
    const payload = { code: 200, message: '성공', data: null };
    await expect(unwrap(Promise.resolve({ data: payload }))).rejects.toBeInstanceOf(
      EmptyResponseError,
    );
  });
});

describe('readData', () => {
  it('서버 응답의 data를 꺼낸다', () => {
    expect(readData({ code: 200, message: '성공', data: 'ok' })).toBe('ok');
  });
});
