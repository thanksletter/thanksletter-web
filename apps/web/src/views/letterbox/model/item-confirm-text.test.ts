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

  it('읽음 처리는 위험 동작이 아니다.', () => {
    expect(itemConfirmText({ action: 'read', letter }).danger).toBe(false);
  });

  it('차단은 보낸 모든 편지가 휴지통으로 이동한다고 주의를 준다.', () => {
    const text = itemConfirmText({ action: 'block', letter });
    expect(text.title).toBe('민서 님을 차단할까요?');
    expect(text.body.join(' ')).toContain('모든 편지는 전부 휴지통으로 이동합니다');
  });

  it('임시 저장 삭제는 되돌릴 수 없다고 안내한다.', () => {
    const draft = { code: 'own-draft', recipient: { name: '민서' }, removeOn: '2027. 3. 20.' };
    expect(itemConfirmText({ action: 'discard', draft })).toMatchObject({
      title: '임시 저장한 편지를 삭제할까요?',
      action: '삭제',
      danger: true,
    });
  });
});
