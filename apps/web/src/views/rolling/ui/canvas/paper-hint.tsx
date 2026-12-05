import styles from '../rolling.module.scss';

export function PaperHint() {
  return (
    <p className={styles.paperHint} hidden>
      붙일 자리를 눌러 주세요
    </p>
  );
}
