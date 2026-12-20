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
});
