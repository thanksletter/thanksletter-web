'use client';

import { PersonAvatar, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { MouseEvent } from 'react';

import { type Friend, friendStatusText } from '@/entities/friend';

import { useFriendsApi } from '../../model/friends-context';
import { PersonBody } from '../common/person-body';
import { FriendMenu } from '../friend-menu/friend-menu';
import styles from '../friends-page.module.scss';
import { MoreButton } from './more-button';

type FriendRowProps = { friend: Friend };

export function FriendRow({ friend }: FriendRowProps) {
  const { menu, memoOf } = useFriendsApi();
  const open = menu.isOpenFor(friend.id);
  const onToggle = (event: MouseEvent) => {
    event.stopPropagation();
    menu.toggle(friend);
  };
  return (
    <div className={cx(styles.peopleRow, ui.menuAnchor)}>
      <button
        className={styles.peopleOpen}
        type="button"
        aria-label={`${friend.name} 메뉴 열기`}
        onClick={onToggle}
      >
        <PersonAvatar name={friend.name} tone={friend.tone} photo={friend.photo} />
        <PersonBody
          name={friend.name}
          sub={friendStatusText(friend) || memoOf(friend.id) || friend.sub}
        />
      </button>
      <MoreButton name={friend.name} expanded={open} onClick={onToggle} />
      {open && <FriendMenu friend={friend} />}
    </div>
  );
}
