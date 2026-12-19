import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { RemoteCursor } from './remote-cursor';

export function RemoteCursors() {
  const { paperCursors } = useRollingContext();
  if (!paperCursors.cursors.size) return null;
  return (
    <div className={styles.remoteCursors}>
      {[...paperCursors.cursors.values()].map((cursor) => (
        <RemoteCursor key={cursor.userSeq} cursor={cursor} />
      ))}
    </div>
  );
}
