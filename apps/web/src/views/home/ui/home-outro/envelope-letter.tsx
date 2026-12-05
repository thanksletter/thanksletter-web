import styles from '../home-page.module.scss';

export function EnvelopeLetter() {
  return (
    <span className={styles.envelopeLetter}>
      <span className={styles.envelopeTo}>
        아버지, 어머니
        <br />
        올해도 감사했습니다.
      </span>
      <span className={styles.envelopeBody}>
        한 해 동안 건강하게 잘 버텨 주셔서 감사해요. 늘 든든하게 곁에 있어 주셔서 고맙고,
        사랑합니다.
      </span>
      <span className={styles.envelopeCrease} />
    </span>
  );
}
