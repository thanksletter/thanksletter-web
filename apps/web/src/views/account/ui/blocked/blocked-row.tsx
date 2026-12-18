import { Avatar, Button, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { BlockedPerson } from '@/entities/friend';

import styles from '../account.module.scss';

type BlockedRowProps = { person: BlockedPerson; onUnblock: () => void };

export function BlockedRow({ person, onUnblock }: BlockedRowProps) {
  return (
    <div className={cx(ui.listItem, styles.accountListItem)}>
      <Avatar tone={8}>{person.name.slice(0, 1)}</Avatar>
      <span className={ui.listItemBody}>
        <span className={ui.listItemTitle}>{person.name}</span>
        {person.date && <span className={ui.listItemSub}>{person.date} 차단</span>}
      </span>
      <Button size="small" variant="ghost" onClick={onUnblock}>
        차단 해제
      </Button>
    </div>
  );
}
