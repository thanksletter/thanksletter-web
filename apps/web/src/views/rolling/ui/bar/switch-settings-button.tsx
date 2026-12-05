import { LayoutIcon } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../rolling.module.scss';

type SwitchSettingsButtonProps = { hidden: boolean; onClick: () => void };

export function SwitchSettingsButton({ hidden, onClick }: SwitchSettingsButtonProps) {
  return (
    <button
      className={cx(styles.paperSwitchCreate, styles.paperSwitchBg)}
      type="button"
      role="menuitem"
      hidden={hidden}
      onClick={onClick}
    >
      <LayoutIcon className={styles.paperIcon} />
      롤링 페이퍼 설정
    </button>
  );
}
