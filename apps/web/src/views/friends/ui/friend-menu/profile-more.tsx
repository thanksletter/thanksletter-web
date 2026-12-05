'use client';

import { MoreIcon } from '@thanksletter/ui';

import type { Friend } from '@/entities/friend';

import { useFriendsApi } from '../../model/friends-context';
import styles from '../friends-page.module.scss';

type ProfileMoreProps = { friend: Friend };

export function ProfileMore({ friend }: ProfileMoreProps) {
  const { menu, onUnfriend, onEditMemo } = useFriendsApi();
  return (
    <span className={styles.peopleProfileMoreWrap}>
      <button
        className={styles.peopleProfileMore}
        type="button"
        aria-label="더보기"
        aria-haspopup="menu"
        aria-expanded={menu.moreOpen}
        onClick={(event) => {
          event.stopPropagation();
          menu.toggleMore();
        }}
      >
        <MoreIcon />
      </button>
      <span className={styles.peopleProfileMoreMenu} hidden={!menu.moreOpen}>
        <button
          className={styles.peopleProfileDanger}
          type="button"
          role="menuitem"
          onClick={onUnfriend}
        >
          친구 해제
        </button>
        <button
          className={styles.peopleProfileItem}
          type="button"
          role="menuitem"
          onClick={() => onEditMemo(friend)}
        >
          설명 수정
        </button>
      </span>
    </span>
  );
}
