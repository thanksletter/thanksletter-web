import styles from '../write-page.module.scss';

type BodyCountProps = { length: number };

export function BodyCount({ length }: BodyCountProps) {
  return (
    <p className={styles.bodyCount}>
      <span>{length.toLocaleString('ko-KR')}</span> / 1,000
    </p>
  );
}
