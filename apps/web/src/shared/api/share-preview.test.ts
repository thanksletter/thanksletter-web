import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchSharePreview, isShareKind, readShareToken } from './share-preview';

const BASE_URL = 'https://api.test';

function respond(body: unknown, status = 200) {
  const request = vi.fn((_url: URL, _init?: RequestInit) =>
    Promise.resolve(new Response(JSON.stringify(body), { status })),
  );
  vi.stubGlobal('fetch', request);
  return request;
}

describe('fetchSharePreview', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('친구 초대 미리보기를 초대한 사람의 정보로 읽는다.', async () => {
    const request = respond({
      code: 200,
      message: 'OK',
      data: { inviterNickname: '하늘', inviterProfileImageUrl: 'https://cdn.test/a.jpg' },
    });

    await expect(fetchSharePreview('friend-invite', 'abc', { baseUrl: BASE_URL })).resolves.toEqual(
      { nickname: '하늘', profileImageUrl: 'https://cdn.test/a.jpg', paperTitle: null },
    );
    expect(request.mock.calls[0]?.[0].toString()).toBe(
      'https://api.test/api/friends/invitations/abc/preview',
    );
  });

  it('롤링 페이퍼 미리보기는 주인 정보와 제목을 읽는다.', async () => {
    const request = respond({
      code: 200,
      message: 'OK',
      data: { title: '졸업 축하', ownerNickname: '바다', ownerProfileImageUrl: null },
    });

    await expect(fetchSharePreview('rolling-paper', 'r/1', { baseUrl: BASE_URL })).resolves.toEqual(
      { nickname: '바다', profileImageUrl: null, paperTitle: '졸업 축하' },
    );
    expect(request.mock.calls[0]?.[0].toString()).toBe(
      'https://api.test/api/rolling-papers/share/r%2F1/preview',
    );
  });

  it('비회원 편지 미리보기는 보낸 사람 정보를 읽는다.', async () => {
    const request = respond({
      code: 200,
      message: 'OK',
      data: { senderNickname: '구름', senderProfileImageUrl: '' },
    });

    await expect(fetchSharePreview('guest-note', 'g1', { baseUrl: BASE_URL })).resolves.toEqual({
      nickname: '구름',
      profileImageUrl: null,
      paperTitle: null,
    });
    expect(request.mock.calls[0]?.[0].toString()).toBe(
      'https://api.test/api/guest-notes/g1/preview',
    );
  });

  it('주소를 지정하지 않으면 서버 환경 변수의 API 주소를 사용한다.', async () => {
    vi.stubEnv('THANKSLETTER_API_URL', 'https://env.test');
    const request = respond({ code: 200, message: 'OK', data: { senderNickname: '구름' } });

    await fetchSharePreview('guest-note', 'g1');

    expect(request.mock.calls[0]?.[0].toString()).toBe(
      'https://env.test/api/guest-notes/g1/preview',
    );
  });

  it('닉네임이 없으면 미리보기를 사용하지 않는다.', async () => {
    respond({ code: 200, message: 'OK', data: { inviterNickname: null } });

    await expect(fetchSharePreview('friend-invite', 'abc', { baseUrl: BASE_URL })).resolves.toBe(
      null,
    );
  });

  it('응답 본문이 비어 있으면 미리보기를 사용하지 않는다.', async () => {
    respond({ code: 200, message: 'OK', data: null });

    await expect(fetchSharePreview('guest-note', 'g1', { baseUrl: BASE_URL })).resolves.toBe(null);
  });

  it('찾을 수 없는 링크면 미리보기를 사용하지 않는다.', async () => {
    respond({ code: 404, message: 'Not Found' }, 404);

    await expect(fetchSharePreview('guest-note', 'g1', { baseUrl: BASE_URL })).resolves.toBe(null);
  });

  it('연결하지 못하면 미리보기를 사용하지 않는다.', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));

    await expect(fetchSharePreview('guest-note', 'g1', { baseUrl: BASE_URL })).resolves.toBe(null);
  });

  it('API 주소 환경 변수가 잘못되면 미리보기를 사용하지 않는다.', async () => {
    vi.stubEnv('THANKSLETTER_API_URL', 'not-a-url');
    const request = respond({ code: 200, message: 'OK', data: { senderNickname: '구름' } });

    await expect(fetchSharePreview('guest-note', 'g1')).resolves.toBe(null);
    expect(request).not.toHaveBeenCalled();
  });

  it('제한 시간을 지정해 요청한다.', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout');
    respond({ code: 200, message: 'OK', data: { senderNickname: '구름' } });

    await fetchSharePreview('guest-note', 'g1', { baseUrl: BASE_URL, timeoutMs: 500 });

    expect(timeout).toHaveBeenCalledWith(500);
    timeout.mockRestore();
  });
});

describe('isShareKind', () => {
  it('공유 미리보기 종류만 허용한다.', () => {
    expect(isShareKind('rolling-paper')).toBe(true);
    expect(isShareKind('letter')).toBe(false);
    expect(isShareKind(null)).toBe(false);
  });
});

describe('readShareToken', () => {
  it('첫 번째 값을 토큰으로 읽는다.', () => {
    expect(readShareToken('abc')).toBe('abc');
    expect(readShareToken(['first', 'second'])).toBe('first');
  });

  it('비어 있거나 너무 긴 토큰은 사용하지 않는다.', () => {
    expect(readShareToken(undefined)).toBe(null);
    expect(readShareToken('')).toBe(null);
    expect(readShareToken('a'.repeat(257))).toBe(null);
  });
});
