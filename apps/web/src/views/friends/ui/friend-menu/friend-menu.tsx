'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { Friend } from '@/entities/friend';

import { useFriendsApi } from '../../model/friends-context';
import styles from '../friends-page.module.scss';
import { FriendMenuActions } from './friend-menu-actions';
import { FriendMenuHead } from './friend-menu-head';

type FriendMenuProps = { friend: Friend };

export function FriendMenu({ friend }: FriendMenuProps) {
  const { menu } = useFriendsApi();
  const { bindMenu } = menu;
  return (
    <div className={styles.peopleMenu} ref={bindMenu}>
      <div
        className={cx(ui.menuScrim, styles.peopleMenuScrim)}
        aria-hidden="true"
        onClick={menu.close}
      />
      <div className={cx(ui.menu, styles.peopleProfile)} role="menu">
        <FriendMenuHead friend={friend} />
        <FriendMenuActions friend={friend} />
      </div>
    </div>
  );
}
