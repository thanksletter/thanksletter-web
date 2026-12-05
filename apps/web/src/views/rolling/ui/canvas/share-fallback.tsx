import { CopyFallback } from '@thanksletter/ui';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

export function ShareFallback() {
  const { share } = useRollingContext();
  const { bindField } = share;
  return (
    <CopyFallback
      className={styles.paperCopyFallback}
      aria-label="내 롤링 페이퍼 링크"
      ref={bindField}
      hidden
    />
  );
}
