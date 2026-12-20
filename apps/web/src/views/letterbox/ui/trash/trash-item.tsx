import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { preview, type TrashEntry } from '@/entities/letter';

import { initialOf, toneOf } from '../../model/letterbox';
import { SOON_DAYS } from '../../model/trash';
import styles from './trash.module.scss';

type TrashItemProps = { item: TrashEntry; onRestore: () => void; onPurge: () => void };

export function TrashItem({ item, onRestore, onPurge }: TrashItemProps) {
  const { person, sent, body, daysLeft: left } = item;
  return (
    <div className={cx(ui.listItem, styles.trashItem)}>
      <span className={ui.avatar} data-tone={toneOf(person)}>
        {initialOf(person)}
      </span>
      <span className={ui.listItemBody}>
        <span className={ui.listItemTitle}>
          {sent ? `${person.name} 님에게 보낸 편지` : person.name}
        </span>
        <span className={ui.listItemSub}>{preview(body)}</span>
        <span className={styles.trashLeft} data-soon={left <= SOON_DAYS ? '' : undefined}>
          {left}일 후 영구 삭제
        </span>
      </span>
      <span className={styles.trashActions}>
        <button className={cx(ui.btn, ui.small, ui.ghost)} type="button" onClick={onRestore}>
          되돌리기
        </button>
        <button className={cx(ui.btn, ui.small, ui.ghost)} type="button" onClick={onPurge}>
          영구 삭제
        </button>
      </span>
    </div>
  );
}
