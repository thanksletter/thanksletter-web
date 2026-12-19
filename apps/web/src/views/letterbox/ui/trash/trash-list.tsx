import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { type TrashEntry } from '@/entities/letter';

import styles from './trash.module.scss';
import { TrashItem } from './trash-item';

type TrashListProps = {
  items: TrashEntry[];
  onRestore: (code: string) => void;
  onPurge: (code: string) => void;
};

export function TrashList({ items, onRestore, onPurge }: TrashListProps) {
  return (
    <div className={cx(ui.list, styles.trashList)} hidden={items.length === 0}>
      {items.map((item) => (
        <TrashItem
          key={item.code}
          item={item}
          onRestore={() => onRestore(item.code)}
          onPurge={() => onPurge(item.code)}
        />
      ))}
    </div>
  );
}
