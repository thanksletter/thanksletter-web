import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { type LetterPerson } from '@/entities/letter';

import styles from '../letterbox.module.scss';
import { ItemAvatar } from './item-avatar';

type SentItemProps = {
  code: string;
  person: LetterPerson;
  date: string;
  sub: string;
  label: string;
  tone: string;
  current: boolean;
  onOpen: () => void;
};

export function SentItem({ code, person, date, sub, label, tone, current, onOpen }: SentItemProps) {
  return (
    <button
      className={styles.inboxItem}
      type="button"
      data-code={code}
      aria-current={current ? 'true' : undefined}
      onClick={onOpen}
    >
      <ItemAvatar person={person} />
      <span className={styles.inboxItemBody}>
        <span className={styles.inboxItemName}>{person.name}</span>
        <span className={styles.inboxItemPreview}>{sub}</span>
      </span>
      <span className={styles.inboxItemMeta}>
        <span className={cx(ui.badge, ui.status)} data-tone={tone || undefined}>
          {label}
        </span>
        <span className={styles.inboxItemDate}>{date}</span>
      </span>
    </button>
  );
}
