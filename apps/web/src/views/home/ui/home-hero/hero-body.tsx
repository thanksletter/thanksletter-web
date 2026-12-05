import styles from '../home-page.module.scss';

export function HeroBody() {
  return (
    <p className={styles.heroBody}>
      <span className={styles.heroPhrase}>말로 하기엔 쑥스럽고,</span>{' '}
      <span className={styles.heroPhrase}>그냥 넘기기엔 아쉬운 고마운 순간들.</span>
      <br />
      <span className={styles.heroPhrase}>한 해 동안 전하지 못했던 우리의 진심을 전해 봐요.</span>
    </p>
  );
}
