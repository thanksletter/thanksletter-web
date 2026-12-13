import { PlusIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../friends-page.module.scss';

type AddFriendRowProps = { onAdd: () => void };

export function AddFriendRow({ onAdd }: AddFriendRowProps) {
  return (
    <div className={cx(styles.peopleList, styles.peopleAddList)}>
      <button className={cx(styles.peopleRow, styles.peopleAddRow)} type="button" onClick={onAdd}>
        <span className={cx(ui.avatar, styles.peopleAddMark)}>
          <PlusIcon className={styles.peopleAddIcon} />
        </span>
        <span className={styles.peopleBody}>
          <span className={styles.peopleName}>친구 추가</span>
        </span>
      </button>
    </div>
  );
}
