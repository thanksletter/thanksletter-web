import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../friends-page.module.scss';

type RequestPreviewHeadProps = { count: number; showAll: boolean; onShowAll: () => void };

export function RequestPreviewHead({ count, showAll, onShowAll }: RequestPreviewHeadProps) {
  return (
    <div className={styles.peopleSectionHead}>
      <p className={styles.peopleLabel}>
        받은 친구 요청 <b className={styles.peopleLabelCount}>{count}</b>
      </p>
      {showAll && (
        <button className={cx(ui.link, styles.peopleMoreLink)} type="button" onClick={onShowAll}>
          {`모두 보기 ${count}`}
        </button>
      )}
    </div>
  );
}
