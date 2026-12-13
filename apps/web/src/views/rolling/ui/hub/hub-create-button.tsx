import { PlusIcon } from '@thanksletter/ui';

import styles from '../rolling.module.scss';

type HubCreateButtonProps = { onClick: () => void };

export function HubCreateButton({ onClick }: HubCreateButtonProps) {
  return (
    <button className={styles.paperHubCreate} type="button" onClick={onClick}>
      <PlusIcon className={styles.paperIcon} />
      추가
    </button>
  );
}
