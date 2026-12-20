import { describe, expect, it } from 'vitest';

import { badgeText, notificationDate, notificationLabel } from './notification';

describe('notificationLabel', () => {
  it('알림 종류마다 분류 이름을 돌려준다', () => {
    expect(notificationLabel('FRIEND_REQUEST_RECEIVED')).toBe('친구 요청');
    expect(notificationLabel('FRIEND_ADDED')).toBe('친구');
    expect(notificationLabel('NOTE_RECEIVED')).toBe('쪽지');
    expect(notificationLabel('POST_IT_RECEIVED')).toBe('포스트잇');
    expect(notificationLabel('ROLLING_PAPER_INVITED')).toBe('롤링 페이퍼');
  });
});

describe('notificationDate', () => {
  it('날짜를 연.월.일 (요일) 형식으로 표시한다', () => {
    expect(notificationDate('2026-12-15T03:00:00')).toBe('2026.12.15 (화)');
  });
});

describe('badgeText', () => {
  it('99개까지는 개수를, 넘으면 99+를 표시한다', () => {
    expect(badgeText(3)).toBe('3');
    expect(badgeText(99)).toBe('99');
    expect(badgeText(100)).toBe('99+');
  });
});
