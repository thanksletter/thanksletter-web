import { PencilIcon } from '@thanksletter/ui';

import styles from '../account.module.scss';

type ProfileStatusProps = { status: string; onEdit: () => void };

export function ProfileStatus({ status, onEdit }: ProfileStatusProps) {
  return (
    <button className={styles.accountStatus} type="button" onClick={onEdit}>
      <span className={styles.accountStatusText} data-empty={status ? undefined : ''}>
        {status || '상태 메시지를 입력해 보세요'}
      </span>
      <PencilIcon className={styles.accountStatusIcon} />
    </button>
  );
}
