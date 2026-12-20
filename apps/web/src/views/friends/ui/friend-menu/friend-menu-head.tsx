'use client';

import { PersonAvatar } from '@thanksletter/ui';

import { type Friend, friendStatusText } from '@/entities/friend';

import { useFriendsApi } from '../../model/friends-context';
import { PersonBody } from '../common/person-body';
import styles from '../friends-page.module.scss';
import { ProfileMore } from './profile-more';

type FriendMenuHeadProps = { friend: Friend };

export function FriendMenuHead({ friend }: FriendMenuHeadProps) {
  const memo = useFriendsApi().memoOf(friend.id);
  return (
    <div className={styles.peopleProfileHead}>
      <PersonAvatar name={friend.name} tone={friend.tone} photo={friend.photo} />
      <PersonBody name={friend.name} sub={friendStatusText(friend) || friend.sub}>
        <span className={styles.peopleMemo} hidden={!memo}>
          {memo ? `설명: ${memo}` : ''}
        </span>
      </PersonBody>
      <ProfileMore friend={friend} />
    </div>
  );
}
