import type { Change } from '../../model/changes';
import styles from '../about-page.module.scss';
import { ChangeSide } from './change-side';

type ChangeCardProps = {
  change: Change;
};

export function ChangeCard({ change }: ChangeCardProps) {
  return (
    <li className={styles.aboutChange}>
      <div className={styles.aboutChangePair}>
        <ChangeSide side={change.before} position="before" />
        <span className={styles.aboutChangeArrow} aria-hidden="true">
          →
        </span>
        <ChangeSide side={change.after} position="after" />
      </div>
      <p className={styles.aboutChangeTitle}>{change.title}</p>
      <p className={styles.aboutChangeText}>{change.text}</p>
    </li>
  );
}
