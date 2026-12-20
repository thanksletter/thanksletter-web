import { describe, expect, it } from 'vitest';

import type { PaperDetailResponse } from './server-paper';
import { linkKey, MINE, toStoredPaper } from './stored-paper';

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

  it('닉네임이 없는 다른 사람의 나에게 받기는 응답의 제목을 이름으로 저장한다', () => {
    const paper = toStoredPaper(
      detail({ paperType: 'PERSONAL', owner: false, title: '내 롤링 페이퍼' }),
      'token',
    );

    expect(paper.name).toBe('내 롤링 페이퍼');
  });

  it('닉네임이 있는 함께 쓰기는 응답의 제목을 이름으로 저장한다', () => {
    const paper = toStoredPaper(detail({ paperType: 'GROUP', ownerNickname: '가람' }));

    expect(paper.name).toBe('개발팀');
  });
});
