import { HTTPError } from '@thanksletter/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import {
  answerInvite,
  befriendSharedPaperOwner,
  createPersonalPaper,
  fetchLinkOpen,
  fetchPaperList,
  fetchReceivedInvites,
  fetchSharePreview,
  inviteMember,
  joinSharedPaper,
  leavePaper,
  removeMember,
} from './rolling-paper-api';

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

describe('롤링 페이퍼 멤버 API', () => {
  beforeEach(() => {
    vi.mocked(http.post).mockReset();
    vi.mocked(http.delete).mockReset();
  });

  it('초대할 친구의 사용자 번호를 숫자로 보낸다', async () => {
    await inviteMember('paper00001', '11');

    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers/paper00001/invitations', {
      json: { inviteeUserSeq: 11 },
    });
  });

  it('멤버를 내보내면 멤버 경로로 삭제를 요청한다', async () => {
    await removeMember('paper00001', '11');

    expect(http.delete).toHaveBeenCalledWith('/api/rolling-papers/paper00001/members/11');
  });

  it('롤링 페이퍼에서 나가면 나가기 경로로 요청한다', async () => {
    await leavePaper('paper00001');

    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers/paper00001/leave');
  });
});

describe('createPersonalPaper', () => {
  beforeEach(() => {
    vi.mocked(http.post)
      .mockReset()
      .mockReturnValue({
        json: () =>
          Promise.resolve({ code: 201, message: '', data: { rollingPaperId: 'mine000001' } }),
      } as unknown as ReturnType<typeof http.post>);
  });

  it('고른 배경으로 나에게 받기 롤링 페이퍼 생성을 요청한다', async () => {
    const paperId = await createPersonalPaper({ paint: 'sky', pattern: 'dots' });

    expect(paperId).toBe('mine000001');
    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers', {
      json: {
        paperType: 'PERSONAL',
        title: '내 롤링 페이퍼',
        description: null,
        backgroundColor: 'SKY',
        backgroundPattern: 'DOTS',
        password: null,
      },
    });
  });
});

describe('롤링 페이퍼 참여 요청 API', () => {
  beforeEach(() => {
    vi.mocked(http.get).mockReset();
    vi.mocked(http.post).mockReset();
  });

  it('받은 참여 요청 목록을 조회한다', async () => {
    const invites = [
      {
        invitationSeq: 7,
        rollingPaperId: 'paper00001',
        title: '개발팀',
        inviterUserSeq: 11,
        inviterNickname: '가람',
        memberCount: 3,
      },
    ];
    vi.mocked(http.get).mockReturnValue({
      json: () => Promise.resolve({ code: 200, message: '', data: invites }),
    } as unknown as ReturnType<typeof http.get>);

    await expect(fetchReceivedInvites()).resolves.toEqual(invites);
    expect(http.get).toHaveBeenCalledWith('/api/rolling-papers/invitations/received', {
      searchParams: { limit: 50 },
    });
  });

  it('참여 요청을 승인하면 승인 경로로 요청한다', async () => {
    await answerInvite(7, true);

    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers/invitations/7/accept');
  });

  it('참여 요청을 거절하면 거절 경로로 요청한다', async () => {
    await answerInvite(7, false);

    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers/invitations/7/decline', {
      keepalive: true,
    });
  });
});

describe('공유 링크 함께 쓰기 참여 API', () => {
  beforeEach(() => {
    vi.mocked(http.get).mockReset();
    vi.mocked(http.post).mockReset();
  });

  it('공유 링크 미리보기를 조회한다', async () => {
    const preview = {
      rollingPaperId: 'paper00001',
      title: '개발팀',
      ownerUserSeq: 11,
      ownerNickname: '가람',
      memberCount: 3,
      member: false,
      passwordRequired: true,
    };
    vi.mocked(http.get).mockReturnValue({
      json: () => Promise.resolve({ code: 200, message: '', data: preview }),
    } as unknown as ReturnType<typeof http.get>);

    await expect(fetchSharePreview('token')).resolves.toEqual(preview);
    expect(http.get).toHaveBeenCalledWith('/api/rolling-papers/shared/token/preview');
  });

  it('공유 링크로 주인과 친구 맺기를 요청하고 결과를 돌려준다', async () => {
    const result = { friendAdded: true, ownerNickname: '민서' };
    vi.mocked(http.post).mockReturnValue({
      json: () => Promise.resolve({ code: 200, message: '', data: result }),
    } as unknown as ReturnType<typeof http.post>);

    await expect(befriendSharedPaperOwner('token')).resolves.toEqual(result);
    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers/shared/token/friend');
  });

  it('비밀번호와 함께 참여를 요청하고 롤링 페이퍼 아이디를 돌려준다', async () => {
    vi.mocked(http.post).mockReturnValue({
      json: () =>
        Promise.resolve({ code: 200, message: '', data: { rollingPaperId: 'paper00001' } }),
    } as unknown as ReturnType<typeof http.post>);

    await expect(joinSharedPaper('token', '1234')).resolves.toBe('paper00001');
    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers/shared/token/join', {
      json: { password: '1234' },
    });
  });

  describe('fetchPaperList', () => {
    beforeEach(() => vi.mocked(http.get).mockReset());

    it('롤링 페이퍼가 50개를 넘으면 다음 페이지까지 조회한다', async () => {
      const page = (from: number, count: number) =>
        Array.from({ length: count }, (_, index) => ({ rollingPaperSeq: from - index }));
      vi.mocked(http.get)
        .mockReturnValueOnce({
          json: () => Promise.resolve({ code: 200, message: '', data: page(80, 50) }),
        } as unknown as ReturnType<typeof http.get>)
        .mockReturnValueOnce({
          json: () => Promise.resolve({ code: 200, message: '', data: page(30, 3) }),
        } as unknown as ReturnType<typeof http.get>);

      const papers = await fetchPaperList();

      expect(papers).toHaveLength(53);
      expect(http.get).toHaveBeenLastCalledWith('/api/rolling-papers', {
        searchParams: { limit: 50, index: 31 },
      });
    });
  });
});

describe('fetchLinkOpen', () => {
  const failed = (status: number) =>
    new HTTPError(new Response(null, { status }), new Request('http://localhost'), {} as never);

  it('공유 링크 미리보기가 열리면 열린 링크로 본다', async () => {
    vi.mocked(http.get).mockResolvedValueOnce({} as never);

    await expect(fetchLinkOpen('token')).resolves.toBe(true);
    expect(http.get).toHaveBeenCalledWith('/api/rolling-papers/share/token/preview');
  });

  it('찾을 수 없으면 닫힌 링크로 본다', async () => {
    vi.mocked(http.get).mockRejectedValueOnce(failed(404));

    await expect(fetchLinkOpen('token')).resolves.toBe(false);
  });

  it('일시적인 오류는 닫힌 링크로 보지 않는다', async () => {
    vi.mocked(http.get).mockRejectedValueOnce(failed(500));

    await expect(fetchLinkOpen('token')).rejects.toThrow();
  });
});
