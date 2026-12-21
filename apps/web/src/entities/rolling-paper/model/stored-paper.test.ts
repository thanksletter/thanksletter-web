import { describe, expect, it } from 'vitest';

import type { PaperDetailResponse, PaperSummaryResponse } from './server-paper';
import { linkKey, MINE, shareTokenFrom, toListedPaper, toStoredPaper } from './stored-paper';

const detail = (change: Partial<PaperDetailResponse>): PaperDetailResponse => ({
  rollingPaperId: 'paper00001',
  paperType: 'GROUP',
  title: '개발팀',
  description: null,
  backgroundColor: 'CREAM',
  backgroundPattern: 'DOTS',
  shareToken: 'token',
  owner: false,
  postIts: [],
  ...change,
});

describe('toStoredPaper', () => {
  it('함께 쓰기 멤버는 공유 링크 토큰이 있어도 만든 사람으로 보지 않는다', () => {
    const paper = toStoredPaper(detail({ owner: false }));

    expect(paper).toMatchObject({
      key: 'paper00001',
      kind: 'group',
      owner: false,
      shareToken: 'token',
    });
  });

  it('내가 만든 나에게 받기는 내 롤링 페이퍼로 저장한다', () => {
    const paper = toStoredPaper(detail({ paperType: 'PERSONAL', owner: true }));

    expect(paper).toMatchObject({ key: MINE, kind: 'mine', owner: true });
  });

  it('다른 사람의 나에게 받기는 공유 링크 키로 저장한다', () => {
    const paper = toStoredPaper(
      detail({ paperType: 'PERSONAL', owner: false, shareToken: null }),
      'token',
    );

    expect(paper).toMatchObject({ key: linkKey('token'), kind: 'shared', linkToken: 'token' });
  });

  it('공유 링크 없이 받은 다른 사람의 나에게 받기는 롤링 페이퍼 아이디로 저장한다', () => {
    const paper = toStoredPaper(detail({ paperType: 'PERSONAL', owner: false, shareToken: null }));

    expect(paper).toMatchObject({ key: 'paper00001', kind: 'shared', linkToken: null });
  });

  it('닉네임이 있는 다른 사람의 나에게 받기는 님의 롤링 페이퍼 이름으로 저장한다', () => {
    const paper = toStoredPaper(
      detail({
        paperType: 'PERSONAL',
        owner: false,
        title: '내 롤링 페이퍼',
        ownerNickname: '가람',
      }),
      'token',
    );

    expect(paper.name).toBe('가람 님의 롤링 페이퍼');
  });

  it('내가 만든 나에게 받기는 닉네임이 있어도 응답의 제목을 이름으로 저장한다', () => {
    const paper = toStoredPaper(
      detail({
        paperType: 'PERSONAL',
        owner: true,
        title: '내 롤링 페이퍼',
        ownerNickname: '가람',
      }),
    );

    expect(paper.name).toBe('내 롤링 페이퍼');
  });

  it.each([undefined, ''])(
    '주인 닉네임이 %o이면 내 롤링 페이퍼로 표시하지 않는다',
    (ownerNickname) => {
      const paper = toStoredPaper(
        detail({
          paperType: 'PERSONAL',
          owner: false,
          title: '내 롤링 페이퍼',
          ownerNickname,
        }),
        'token',
      );

      expect(paper.name).toBe('탈퇴한 사용자의 롤링 페이퍼');
    },
  );

  it('닉네임이 있는 함께 쓰기는 응답의 제목을 이름으로 저장한다', () => {
    const paper = toStoredPaper(detail({ paperType: 'GROUP', ownerNickname: '가람' }));

    expect(paper.name).toBe('개발팀');
  });
});

describe('toListedPaper', () => {
  const summary: PaperSummaryResponse = {
    rollingPaperSeq: 1,
    rollingPaperId: 'paper00001',
    paperType: 'PERSONAL',
    title: '내 롤링 페이퍼',
    description: '고마워요',
    backgroundColor: 'MINT',
    backgroundPattern: 'GRID',
    owner: true,
    ownerNickname: '가람',
    postIts: [{ postItId: 'note000001', authorName: '나래', mine: false, colorCode: 'PINK' }],
  };

  it('목록 응답만으로 카드에 필요한 값을 만든다', () => {
    expect(toListedPaper(summary)).toEqual({
      key: MINE,
      paperId: 'paper00001',
      kind: 'mine',
      name: '내 롤링 페이퍼',
      desc: '고마워요',
      background: { paint: 'mint', pattern: 'grid' },
      owner: true,
      notes: [{ id: 'note000001', author: '나래', mine: false, color: 'pink' }],
    });
  });

  it('다른 사람의 나에게 받기는 내 롤링 페이퍼와 구분한다', () => {
    const paper = toListedPaper({ ...summary, owner: false, ownerNickname: '' });

    expect(paper).toMatchObject({
      key: 'paper00001',
      kind: 'shared',
      name: '탈퇴한 사용자의 롤링 페이퍼',
      owner: false,
    });
  });
});

describe('shareTokenFrom', () => {
  const token = 'hummINkJTGgG8tl8GtZ9lNOEVUD9XIcb';

  it('공유 링크 뒤에 붙은 문자를 빼고 공유 토큰만 꺼낸다', () => {
    expect(shareTokenFrom(`${token}?v=abc`)).toBe(token);
    expect(shareTokenFrom(`${token}/`)).toBe(token);
    expect(shareTokenFrom(` ${token} `)).toBe(token);
  });

  it('공유 토큰 형식이 아니면 받은 값을 그대로 돌려준다', () => {
    expect(shareTokenFrom(token)).toBe(token);
    expect(shareTokenFrom('short')).toBe('short');
  });
});
