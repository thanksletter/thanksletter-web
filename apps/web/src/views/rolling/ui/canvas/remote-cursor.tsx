import type { CSSProperties } from 'react';

import type { RemoteCursor as Cursor } from '../../model/remote-cursors';
import styles from '../rolling.module.scss';
import { CursorShape } from './cursor-shape';

export function RemoteCursor({ cursor }: { cursor: Cursor }) {
  const position = {
    '--cursor-x': `${cursor.x}px`,
    '--cursor-y': `${cursor.y}px`,
  } as CSSProperties;
  return (
    <span
      className={styles.remoteCursor}
      style={position}
      data-tone={cursor.tone}
      aria-hidden="true"
    >
      <CursorShape shape={cursor.shape} tone={cursor.tone} variant="solid" />
      <span className={styles.remoteCursorName}>{cursor.name}</span>
    </span>
  );
}
