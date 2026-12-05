import { type Letter, preview } from '@/entities/letter';

import styles from '../letterbox.module.scss';
import { ItemAvatar } from './item-avatar';

type ReceivedItemProps = {
  letter: Letter;
  unread: boolean;
  current: boolean;
  onOpen: () => void;
};

export function ReceivedItem({ letter, unread, current, onOpen }: ReceivedItemProps) {
  return (
    <button
      className={styles.inboxItem}
      type="button"
      data-code={letter.code}
      data-unread={unread ? '' : undefined}
      aria-current={current ? 'true' : undefined}
      onClick={onOpen}
    >
      <ItemAvatar person={letter.from} />
      <span className={styles.inboxItemBody}>
        <span className={styles.inboxItemTop}>
          <span className={styles.inboxItemName}>{letter.from.name}</span>
          <span className={styles.inboxItemDate}>{letter.short ?? letter.date}</span>
        </span>
        <span className={styles.inboxItemPreview}>{preview(letter.body)}</span>
      </span>
      <span className={styles.inboxItemDot} aria-label="안 읽음" />
    </button>
  );
}
