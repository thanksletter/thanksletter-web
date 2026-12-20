import { readFriends } from '@/entities/friend';
import { collectReceived, OUTBOX } from '@/entities/letter';
import { readUserId } from '@/entities/user';
import { routes } from '@/shared/config/routes';

export type AccountStat = { label: string; count: number; href: string };

export function readStats(paperCount: number): AccountStat[] {
  return [
    { label: '받은 편지', count: collectReceived(readUserId).length, href: routes.letterbox },
    {
      label: '보낸 편지',
      count: OUTBOX.length,
      href: `${routes.letterbox}?tab=sent`,
    },
    { label: '친구', count: readFriends().friends.length, href: routes.friends },
    { label: '롤링 페이퍼', count: paperCount, href: routes.rolling },
  ];
}
