import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  avatarInitial,
  headlineFontSize,
  loadAvatarDataUrl,
  shareHeadline,
  shareLabel,
} from './share-image';

function respond(body: BodyInit | null, init: ResponseInit) {
  const request = vi.fn((_url: URL, _init?: RequestInit) =>
    Promise.resolve(new Response(body, init)),
  );
  vi.stubGlobal('fetch', request);
  return request;
}

describe('loadAvatarDataUrl', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('프로필 사진을 데이터 주소로 읽는다.', async () => {
    respond(new Uint8Array([1, 2, 3]), { headers: { 'Content-Type': 'image/jpeg' } });

    await expect(loadAvatarDataUrl('https://cdn.test/a.jpg')).resolves.toBe(
      'data:image/jpeg;base64,AQID',
    );
  });

  it('http 주소는 https로 바꿔 요청한다.', async () => {
    const request = respond(new Uint8Array([1]), {
      headers: { 'Content-Type': 'image/png; charset=binary' },
    });

    await expect(loadAvatarDataUrl('http://cdn.test/a.png')).resolves.toBe(
      'data:image/png;base64,AQ==',
    );
    expect(request.mock.calls[0]?.[0].toString()).toBe('https://cdn.test/a.png');
  });

  it('주소가 없거나 잘못되면 요청하지 않는다.', async () => {
    const request = respond(null, {});

    await expect(loadAvatarDataUrl(null)).resolves.toBe(null);
    await expect(loadAvatarDataUrl('not a url')).resolves.toBe(null);
    await expect(loadAvatarDataUrl('ftp://cdn.test/a.png')).resolves.toBe(null);
    expect(request).not.toHaveBeenCalled();
  });

  it('지원하지 않는 형식이나 실패 응답은 사용하지 않는다.', async () => {
    respond(new Uint8Array([1]), { headers: { 'Content-Type': 'image/webp' } });
    await expect(loadAvatarDataUrl('https://cdn.test/a.webp')).resolves.toBe(null);

    respond(null, { status: 404, headers: { 'Content-Type': 'image/png' } });
    await expect(loadAvatarDataUrl('https://cdn.test/a.png')).resolves.toBe(null);
  });

  it('빈 사진이나 너무 큰 사진은 사용하지 않는다.', async () => {
    respond(new Uint8Array([]), { headers: { 'Content-Type': 'image/png' } });
    await expect(loadAvatarDataUrl('https://cdn.test/a.png')).resolves.toBe(null);

    respond(new Uint8Array(3 * 1024 * 1024 + 1), { headers: { 'Content-Type': 'image/png' } });
    await expect(loadAvatarDataUrl('https://cdn.test/a.png')).resolves.toBe(null);
  });

  it('연결하지 못하면 사용하지 않는다.', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));

    await expect(loadAvatarDataUrl('https://cdn.test/a.png')).resolves.toBe(null);
  });
});

describe('avatarInitial', () => {
  it('닉네임의 첫 글자를 대문자로 반환한다.', () => {
    expect(avatarInitial(' 하늘')).toBe('하');
    expect(avatarInitial('sky')).toBe('S');
    expect(avatarInitial('')).toBe('');
  });
});

describe('shareLabel', () => {
  it('공유 종류별 이름을 반환한다.', () => {
    expect(shareLabel('friend-invite')).toBe('친구 초대');
    expect(shareLabel('rolling-paper')).toBe('롤링 페이퍼');
    expect(shareLabel('guest-note')).toBe('감사 편지');
  });
});

describe('shareHeadline', () => {
  it('닉네임과 나머지 문구를 두 줄로 나눈다.', () => {
    expect(shareHeadline('friend-invite', '하늘')).toEqual(['하늘님이', '친구 초대를 보냈어요']);
    expect(shareHeadline('rolling-paper', '바다')).toEqual([
      '바다님의 롤링 페이퍼에',
      '마음을 남겨 주세요',
    ]);
    expect(shareHeadline('guest-note', '구름')).toEqual(['구름님이', '감사 편지를 보냈어요']);
  });
});

describe('headlineFontSize', () => {
  it('줄바꿈할 수 없는 가장 긴 단어에 맞춰 글자 크기를 줄인다.', () => {
    expect(headlineFontSize(['하늘님이', '친구 초대를 보냈어요'])).toBe(58);
    expect(headlineFontSize(['Thankful Friend Forever님의 롤링 페이퍼에'])).toBe(58);
    expect(headlineFontSize(['가'.repeat(15), '친구 초대를 보냈어요'])).toBe(41);
    expect(headlineFontSize(['a'.repeat(20)])).toBe(51);
  });

  it('최소 크기보다 작게 줄이지 않는다.', () => {
    expect(headlineFontSize(['가'.repeat(40)])).toBe(34);
    expect(headlineFontSize([''])).toBe(58);
  });
});
