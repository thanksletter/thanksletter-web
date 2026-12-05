import { GearIcon } from '@thanksletter/ui';

import styles from '../rolling.module.scss';

type SettingsButtonProps = { hidden: boolean; onClick: () => void };

export function SettingsButton({ hidden, onClick }: SettingsButtonProps) {
  return (
    <button
      className={styles.paperIconBtn}
      type="button"
      aria-label="롤링 페이퍼 설정"
      title="롤링 페이퍼 설정"
      hidden={hidden}
      onClick={onClick}
    >
      <GearIcon className={styles.paperIcon} />
    </button>
  );
}
