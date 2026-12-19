'use client';

import { Button } from '@thanksletter/ui';

import type { Friend } from '@/entities/friend';

import { useFriendShortcuts } from '../../model/use-friend-shortcuts';
import styles from '../friends-page.module.scss';

type FriendMenuActionsProps = { friend: Friend };

export function FriendMenuActions({ friend }: FriendMenuActionsProps) {
  const shortcuts = useFriendShortcuts();
  return (
    <div className={styles.peopleProfileActions}>
      <Button
        variant="primary"
        size="medium"
        role="menuitem"
        onClick={() => shortcuts.write(friend)}
      >
        편지 쓰기
      </Button>
      <Button
        variant="ghost"
        size="medium"
        role="menuitem"
        className={styles.profileGhost}
        onClick={() => void shortcuts.paper(friend)}
      >
        롤링 페이퍼
      </Button>
    </div>
  );
}
