import type { CSSProperties } from 'react';

import { toneOf } from '@/entities/friend';

import type { RemoteCursor as Cursor } from '../../model/remote-cursors';
import styles from '../rolling.module.scss';

export function RemoteCursor({ cursor }: { cursor: Cursor }) {
  const position = {
    '--cursor-x': `${cursor.x}px`,
    '--cursor-y': `${cursor.y}px`,
  } as CSSProperties;
  return (
    <span
      className={styles.remoteCursor}
      style={position}
      data-tone={toneOf(cursor.userSeq)}
      aria-hidden="true"
    >
      <svg className={styles.remoteCursorArrow} viewBox="0 0 16 20">
        <path d="M1 1 L1 16 L5 12 L8 19 L11 18 L8 11 L14 11 Z" />
      </svg>
      <span className={styles.remoteCursorName}>{cursor.name}</span>
    </span>
  );
}
