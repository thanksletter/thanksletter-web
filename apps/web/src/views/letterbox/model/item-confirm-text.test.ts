import { describe, expect, it } from 'vitest';

import type { Letter } from '@/entities/letter';

import { itemConfirmText } from './item-confirm-text';

const letter: Letter = {
  code: '12',
  from: { name: '민서', uid: '3' },
  to: { name: '', self: true },
  body: '감사',
  date: '2026. 12. 19.',
};

describe('받은 편지 메뉴 확인 문구', () => {
  it('삭제는 휴지통으로 옮긴다고 안내한다.', () => {
    expect(itemConfirmText({ action: 'remove', letter })).toMatchObject({
      action: '삭제',
      danger: true,
    });
  });

  it('보낸 편지는 받은 사람의 편지함에 남는다고 안내한다.', () => {
    const sent = { ...letter, to: { name: '지훈', uid: '4' } };
    const text = itemConfirmText({ action: 'removeSent', letter: sent });
    expect(text.title).toBe('편지를 휴지통으로 보낼까요?');
    expect(text.body.join(' ')).toContain('지훈 님의 편지함에는 그대로 남아요');
  });

  it('읽음 처리는 위험 동작이 아니다.', () => {
    expect(itemConfirmText({ action: 'read', letter }).danger).toBe(false);
  });

  it('안 읽음 처리는 읽지 않은 편지로 표시한다고 안내한다.', () => {
    expect(itemConfirmText({ action: 'unread', letter })).toMatchObject({
      title: '안 읽음으로 표시할까요?',
      action: '안 읽음 처리',
      danger: false,
    });
  });

  it('차단하면 편지가 보이지 않고 해제하면 다시 보인다고 안내한다.', () => {
    const text = itemConfirmText({ action: 'block', letter });
    expect(text.title).toBe('민서 님을 차단할까요?');
    expect(text.body.join(' ')).toContain('편지함에 보이지 않고, 차단을 해제하면 다시 보여요');
    expect(text.body.join(' ')).not.toContain('휴지통');
  });
});
