import { visibleCursors } from '../../model/remote-cursors';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { RemoteCursor } from './remote-cursor';

export function RemoteCursors() {
  const { paperCursors } = useRollingContext();
  const cursors = visibleCursors(paperCursors.cursors);
  if (!cursors.length) return null;
  return (
    <div className={styles.remoteCursors}>
      {cursors.map((cursor) => (
        <RemoteCursor key={cursor.userSeq} cursor={cursor} />
      ))}
    </div>
  );
}
