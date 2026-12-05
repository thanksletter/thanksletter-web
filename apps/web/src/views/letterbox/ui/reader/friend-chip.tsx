import { ui } from '@thanksletter/ui';

import { type FriendAddView } from '@/entities/friend';

type FriendChipProps = { friend: FriendAddView | null; onClick: () => void };

export function FriendChip({ friend, onClick }: FriendChipProps) {
  if (!friend || friend.hidden) return null;
  return (
    <button className={ui.chipAction} type="button" disabled={friend.disabled} onClick={onClick}>
      {friend.label}
    </button>
  );
}
