'use client';

import { readMemo } from '@/entities/friend';
import { type Letter, preview } from '@/entities/letter';

import { itemKey } from '../../model/letterbox';
import { useLetterboxContext } from '../../model/letterbox-context';
import { useLongPress } from '../../model/use-long-press';
import styles from '../letterbox.module.scss';
import { ItemAvatar } from './item-avatar';
import { ReceivedItemMenu } from './received-item-menu';

type ReceivedItemProps = {
  letter: Letter;
  unread: boolean;
  current: boolean;
  onOpen: () => void;
};

export function ReceivedItem({ letter, unread, current, onOpen }: ReceivedItemProps) {
  const { itemMenu } = useLetterboxContext();
  const key = itemKey('received', letter.code);
  const menuOpen = itemMenu.openCode === key;
  const memo = letter.from.uid ? readMemo(letter.from.uid) : '';
  const press = useLongPress(() => itemMenu.open(key), onOpen);
  return (
    <div className={styles.inboxItemWrap} ref={menuOpen ? itemMenu.wrapRef : undefined}>
      <button
        className={styles.inboxItem}
        type="button"
        data-code={letter.code}
        data-unread={unread ? '' : undefined}
        aria-current={current ? 'true' : undefined}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        {...press}
      >
        <ItemAvatar person={letter.from} />
        <span className={styles.inboxItemBody}>
          <span className={styles.inboxItemTop}>
            <span className={styles.inboxItemWho}>
              <span className={styles.inboxItemName}>{letter.from.name}</span>
              {memo && <span className={styles.inboxItemMemo}>{memo}</span>}
            </span>
            <span className={styles.inboxItemDate}>{letter.short ?? letter.date}</span>
          </span>
          <span className={styles.inboxItemPreview}>{preview(letter.body)}</span>
        </span>
        <span className={styles.inboxItemDot} aria-label="안 읽음" />
      </button>
      {menuOpen && <ReceivedItemMenu letter={letter} unread={unread} />}
    </div>
  );
}
