import { BackIcon } from '@thanksletter/ui';

import styles from '../friends-page.module.scss';

type RequestsSubheadProps = { onBack: () => void };

export function RequestsSubhead({ onBack }: RequestsSubheadProps) {
  return (
    <div className={styles.peopleSubhead}>
      <button
        className={styles.peopleSubheadBack}
        type="button"
        aria-label="친구 목록으로"
        onClick={onBack}
      >
        <BackIcon />
      </button>
      <h2 className={styles.peopleSubheadTitle} id="requests-all-title">
        받은 친구 요청
      </h2>
    </div>
  );
}
