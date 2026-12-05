import { readBlocked, readFriends } from '@/entities/friend';
import { collectReceived, OUTBOX, readSent } from '@/entities/letter';
import { readPaper, THIS_YEAR } from '@/entities/rolling-paper';
import { readUserId } from '@/entities/user';
import { routes } from '@/shared/config/routes';

export type AccountStat = { label: string; count: number; href: string };

function countNotes() {
  const blocked = new Set(readBlocked().map((person) => person.name));
  return readPaper('mine', THIS_YEAR).filter((note) => !blocked.has(note.author)).length;
}

export function readStats(): AccountStat[] {
  return [
    { label: '받은 편지', count: collectReceived(readUserId).length, href: routes.letterbox },
    {
      label: '보낸 편지',
      count: readSent().length + OUTBOX.length,
      href: `${routes.letterbox}?tab=sent`,
    },
    { label: '친구', count: readFriends().friends.length, href: routes.friends },
    { label: '포스트잇', count: countNotes(), href: routes.rolling },
  ];
}
