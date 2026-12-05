import { ui } from '@thanksletter/ui';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { PaperSwitch } from './paper-switch';

export function PaperOwner() {
  const { state } = useRollingContext();
  const title = state.title ?? '내 롤링 페이퍼';
  return (
    <div className={styles.paperOwner}>
      <div>
        <div className={styles.paperTitleRow}>
          <h1 className={ui.visuallyHidden}>{title}</h1>
          <PaperSwitch title={title} />
        </div>
      </div>
    </div>
  );
}
