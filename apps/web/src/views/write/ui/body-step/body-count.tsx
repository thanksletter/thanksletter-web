import { BODY_LIMIT } from '../../model/text-limit';
import styles from '../write-page.module.scss';

type BodyCountProps = { length: number };

export function BodyCount({ length }: BodyCountProps) {
  return (
    <p className={styles.bodyCount}>
      <span>{length.toLocaleString('ko-KR')}</span> / {BODY_LIMIT.toLocaleString('ko-KR')}
    </p>
  );
}
