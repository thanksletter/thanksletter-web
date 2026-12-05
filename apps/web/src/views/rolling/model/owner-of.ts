import { readFriends } from '@/entities/friend';
import { ownerOf as paperOwnerOf, type PaperOwner } from '@/entities/rolling-paper';

export function ownerOf(key: string): PaperOwner | null {
  const owner = paperOwnerOf(key);
  if (owner) return owner;
  const friend = readFriends().friends.find((item) => item.id === key);
  return friend ? { key, name: friend.name, tone: friend.tone } : null;
}
