import styles from '../rolling.module.scss';
import { MembersPicker } from './members-picker';
import { PaperTools } from './paper-tools';

export function PaperActions() {
  return (
    <div className={styles.paperActions}>
      <MembersPicker />
      <PaperTools />
    </div>
  );
}
