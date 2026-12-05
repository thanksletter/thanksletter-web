import styles from '../home-page.module.scss';

export function EnvelopeFolds() {
  return (
    <svg className={styles.envelopeFolds} viewBox="0 0 360 210" preserveAspectRatio="none">
      <path className={styles.envelopeFold} d="M2 40 180 130 358 40" />
      <path className={styles.envelopeFold} d="M4 206 140 112M356 206 220 112" />
    </svg>
  );
}
