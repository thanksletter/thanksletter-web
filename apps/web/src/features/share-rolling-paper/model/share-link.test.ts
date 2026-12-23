import { describe, expect, it } from 'vitest';

import { shareMessage } from './share-link';

const GROUP = { id: 'paper00001', name: '개발팀', owner: 'mine', members: ['mine'] };

describe('shareMessage', () => {
  it('나에게 받기 링크는 로그인하면 포스트잇을 붙일 수 있다고 안내한다', () => {
    expect(shareMessage({ paper: null, group: null, shareToken: 'token' })).toBe(
      '내 롤링 페이퍼 링크를 복사했어요. 링크를 받은 사람이 로그인하면 포스트잇을 붙일 수 있어요.',
    );
  });

  it('함께 쓰기 링크는 참여하면 함께 작성할 수 있다고 안내한다', () => {
    expect(shareMessage({ paper: GROUP, group: GROUP, shareToken: 'token' })).toBe(
      '초대 링크를 복사했어요. 링크를 받은 사람이 참여하면 함께 작성할 수 있어요.',
    );
  });

  it('다른 사람의 개인 롤링 페이퍼 링크는 롤링 페이퍼 이름을 한 번만 적어 안내한다', () => {
    const shared = { ...GROUP, name: '준우 님의 롤링 페이퍼', owner: 'other' };
    expect(shareMessage({ paper: shared, group: null, shareToken: 'token' })).toBe(
      '준우 님의 롤링 페이퍼 링크를 복사했어요. 링크를 받은 사람이 로그인하면 포스트잇을 붙일 수 있어요.',
    );
  });
});
