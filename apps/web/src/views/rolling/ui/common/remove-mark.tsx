import { CloseSmallIcon } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../rolling.module.scss';

type RemoveMarkProps = { className: string; handle: string; label: string };

export function RemoveMark({ className, handle, label }: RemoveMarkProps) {
  return (
    <span
      className={cx(styles.paperRemove, className)}
      data-handle={handle}
      role="button"
      aria-label={label}
    >
      <CloseSmallIcon className={styles.paperRemoveIcon} />
    </span>
  );
}
