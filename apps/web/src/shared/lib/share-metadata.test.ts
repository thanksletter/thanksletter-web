import type { Metadata } from 'next';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  buildShareMetadata,
  resolveShareMetadata,
  shareImagePath,
  shareImageVersion,
} from './share-metadata';

const BASE_URL = 'https://api.test';

const base: Metadata = { title: '친구 초대', robots: { index: false } };

function respond(data: unknown, status = 200) {
  const request = vi.fn(() =>
    Promise.resolve(
      new Response(JSON.stringify({ code: status, message: 'OK', data }), { status }),
    ),
  );
  vi.stubGlobal('fetch', request);
  return request;
}

describe('buildShareMetadata', () => {
  it('친구 초대는 초대한 사람의 닉네임을 제목에 넣는다.', () => {
    const metadata = buildShareMetadata(
      'friend-invite',
      'abc',
      { nickname: '하늘', profileImageUrl: null, paperTitle: null },
      base,
    );

    expect(metadata.title).toBe('친구 초대');
    expect(metadata.robots).toEqual({ index: false });
    expect(metadata.description).toBe(
      'Thanks Letter에서 친구를 맺고 고마운 마음을 주고받아 보세요.',
    );
    expect(metadata.openGraph).toMatchObject({
      siteName: 'Thanks Letter',
      locale: 'ko_KR',
      title: '하늘님이 친구 초대를 보냈어요',
      images: [
        {
          width: 1200,
          height: 630,
          alt: '하늘님이 친구 초대를 보냈어요',
        },
      ],
    });
    expect(metadata.twitter).toMatchObject({
      card: 'summary_large_image',
      title: '하늘님이 친구 초대를 보냈어요',
    });
    expect(JSON.stringify(metadata.openGraph)).toMatch(
      /\/og\/share\?kind=friend-invite&token=abc&v=[0-9a-z]+"/,
    );
  });

  it('롤링 페이퍼는 주인 닉네임과 롤링 페이퍼 제목을 넣는다.', () => {
    const metadata = buildShareMetadata('rolling-paper', 'r1', {
      nickname: '바다',
      profileImageUrl: null,
      paperTitle: '졸업 축하',
    });

    expect(metadata.openGraph).toMatchObject({
      title: '바다님의 롤링 페이퍼에 마음을 남겨 주세요',
      description: '「졸업 축하」 롤링 페이퍼에 함께 마음을 적어 주세요.',
    });
  });

  it('비회원 편지는 보낸 사람만 알리고 편지 내용은 넣지 않는다.', () => {
    const metadata = buildShareMetadata('guest-note', 'g1', {
      nickname: '구름',
      profileImageUrl: null,
      paperTitle: null,
    });

    expect(metadata.openGraph).toMatchObject({
      title: '구름님이 감사 편지를 보냈어요',
      description: '링크를 열어 도착한 편지를 확인해 보세요.',
    });
  });
});

describe('shareImagePath', () => {
  it('토큰을 인코딩해 공유 이미지 주소를 만든다.', () => {
    expect(shareImagePath('rolling-paper', 'a b&c')).toBe(
      '/og/share?kind=rolling-paper&token=a+b%26c',
    );
  });

  it('버전 값을 받으면 공유 이미지 주소에 함께 담는다.', () => {
    expect(shareImagePath('rolling-paper', 'r1', 'abc')).toBe(
      '/og/share?kind=rolling-paper&token=r1&v=abc',
    );
  });
});

describe('shareImageVersion', () => {
  const preview = {
    nickname: '바다',
    profileImageUrl: 'https://image.test/profile/a.png?X-Amz-Signature=1',
    paperTitle: '졸업 축하',
  };

  it('프로필 사진이 바뀌면 다른 버전 값을 만든다.', () => {
    const changed = { ...preview, profileImageUrl: 'https://image.test/profile/b.png' };

    expect(shareImageVersion(changed)).not.toBe(shareImageVersion(preview));
  });

  it('닉네임이나 롤링 페이퍼 제목이 바뀌면 다른 버전 값을 만든다.', () => {
    expect(shareImageVersion({ ...preview, nickname: '하늘' })).not.toBe(
      shareImageVersion(preview),
    );
    expect(shareImageVersion({ ...preview, paperTitle: '생일 축하' })).not.toBe(
      shareImageVersion(preview),
    );
  });

  it('사진 주소의 서명 값만 바뀌면 같은 버전 값을 만든다.', () => {
    const resigned = {
      ...preview,
      profileImageUrl: 'https://image.test/profile/a.png?X-Amz-Signature=2',
    };

    expect(shareImageVersion(resigned)).toBe(shareImageVersion(preview));
  });
});

describe('resolveShareMetadata', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('미리보기를 읽으면 공유 메타데이터를 반환한다.', async () => {
    respond({ senderNickname: '구름', senderProfileImageUrl: null });

    const metadata = await resolveShareMetadata('guest-note', 'g1', base, { baseUrl: BASE_URL });

    expect(metadata.openGraph).toMatchObject({ title: '구름님이 감사 편지를 보냈어요' });
    expect(metadata.robots).toEqual({ index: false });
  });

  it('토큰이 없으면 요청하지 않고 기본 메타데이터를 반환한다.', async () => {
    const request = respond({ senderNickname: '구름' });

    await expect(resolveShareMetadata('guest-note', undefined, base)).resolves.toBe(base);
    expect(request).not.toHaveBeenCalled();
  });

  it('미리보기를 읽지 못하면 기본 메타데이터를 반환한다.', async () => {
    respond(null, 404);

    await expect(
      resolveShareMetadata('friend-invite', 'abc', base, { baseUrl: BASE_URL }),
    ).resolves.toBe(base);
  });
});
