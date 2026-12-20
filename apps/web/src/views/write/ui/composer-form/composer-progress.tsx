import styles from '../write-page.module.scss';

export function ComposerProgress({ percent }: { percent: number }) {
  return (
    <div className={styles.composerProgress} aria-hidden="true">
      <span className={styles.composerProgressBar} style={{ width: `${percent}%` }} />
    </div>
  );
}
