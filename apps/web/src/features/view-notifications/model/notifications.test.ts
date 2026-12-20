import { describe, expect, it } from 'vitest';

import { routes } from '@/shared/config/routes';

import { buildNotifications, NOTIFICATION_LIMIT } from './notifications';

describe('buildNotifications', () => {
  it('친구 요청, 롤링 페이퍼 초대, 안 읽은 편지를 모은다.', () => {
    const items = buildNotifications(
      [
        { code: '1', from: { name: '민서' }, body: '고마워', status: 'unread' },
        { code: '2', from: { name: '지우' }, body: '읽음', status: 'read' },
      ],
      [{ friendRequestSeq: 5, nickname: '하린' }],
      [{ invitationSeq: 9, inviterNickname: '도윤', title: '생일 축하' }],
    );

    expect(items.map((item) => item.id)).toEqual(['friend-5', 'paper-9', 'letter-1']);
    expect(items[0]).toMatchObject({
      text: '하린 님이 친구 요청을 보냈어요',
      href: routes.friends,
    });
    expect(items[1]).toMatchObject({ sub: '생일 축하', href: routes.rolling });
    expect(items[2]).toMatchObject({ text: '민서 님이 편지를 보냈어요', href: routes.letterbox });
  });

  it('알림은 최대 개수까지만 보여 준다.', () => {
    const requests = Array.from({ length: 40 }, (_, index) => ({
      friendRequestSeq: index,
      nickname: `친구${index}`,
    }));
    expect(buildNotifications([], requests, [])).toHaveLength(NOTIFICATION_LIMIT);
  });
});
