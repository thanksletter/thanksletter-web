import type { Friend } from '@/entities/friend';

import styles from '../friends-page.module.scss';
import { FriendRow } from './friend-row';

type FriendListProps = { friends: Friend[] };

export function FriendList({ friends }: FriendListProps) {
  return (
    <div className={styles.peopleList}>
      {friends.map((friend) => (
        <FriendRow key={friend.id} friend={friend} />
      ))}
    </div>
  );
}
