import styles from '../write-page.module.scss';

export function ComposerProgress() {
  return (
    <div className={styles.composerProgress} aria-hidden="true">
      <span className={styles.composerProgressBar} />
    </div>
  );
}
