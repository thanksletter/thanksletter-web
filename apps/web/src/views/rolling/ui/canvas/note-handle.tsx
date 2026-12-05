import { classNames as cx } from '@thanksletter/utils';

import styles from '../rolling.module.scss';

type NoteHandleProps = { kind: 'rotate' | 'resize' };

export function NoteHandle({ kind }: NoteHandleProps) {
  return (
    <span
      className={cx(
        styles.paperHandle,
        kind === 'rotate' ? styles.paperHandleRotate : styles.paperHandleResize,
      )}
      data-handle={kind}
      aria-hidden="true"
    />
  );
}
