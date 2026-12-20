import type { UserStats } from '@/entities/user';
import { routes } from '@/shared/config/routes';

export type AccountStat = { label: string; count: number | null; href: string };

export function readStats(
  stats: UserStats | undefined,
  paperCount: number | undefined,
): AccountStat[] {
  return [
    { label: '받은 편지', count: stats?.receivedNoteCount ?? null, href: routes.letterbox },
    {
      label: '보낸 편지',
      count: stats?.sentNoteCount ?? null,
      href: `${routes.letterbox}?tab=sent`,
    },
    { label: '친구', count: stats?.friendCount ?? null, href: routes.friends },
    { label: '롤링 페이퍼', count: paperCount ?? null, href: routes.rolling },
  ];
}
