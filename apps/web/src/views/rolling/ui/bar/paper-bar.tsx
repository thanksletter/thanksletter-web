import styles from '../rolling.module.scss';
import { PaperActions } from './paper-actions';
import { PaperOwner } from './paper-owner';

export function PaperBar() {
  return (
    <div className={styles.paperBar}>
      <PaperOwner />
      <PaperActions />
    </div>
  );
}
