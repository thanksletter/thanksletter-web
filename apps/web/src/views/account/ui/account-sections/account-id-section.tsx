import { ChevronIcon } from '@thanksletter/ui';

import styles from '../account.module.scss';
import { AccountSection } from './account-section';

type AccountIdSectionProps = { userId: string; onEdit: () => void };

export function AccountIdSection({ userId, onEdit }: AccountIdSectionProps) {
  return (
    <AccountSection id="account" title="계정">
      <button className={styles.accountRow} type="button" onClick={onEdit}>
        <span className={styles.accountRowLabel}>ID</span>
        <span className={styles.accountRowSide}>
          <span>{userId}</span>
          <ChevronIcon className={styles.accountChevron} />
        </span>
      </button>
    </AccountSection>
  );
}
