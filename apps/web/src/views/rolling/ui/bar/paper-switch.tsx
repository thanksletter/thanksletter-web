import { ChevronDownIcon } from '@thanksletter/ui';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { PaperSwitchMenu } from './paper-switch-menu';

type PaperSwitchProps = { title: string };

export function PaperSwitch({ title }: PaperSwitchProps) {
  const { menus } = useRollingContext();
  return (
    <div className={styles.paperSwitch}>
      <button
        className={styles.paperSwitchBtn}
        type="button"
        aria-haspopup="menu"
        aria-expanded={menus.paperMenu}
        aria-label="롤링 페이퍼 선택하기"
        data-paper-toggle
        onClick={() => menus.setPaperMenu(!menus.paperMenu)}
      >
        <span className={styles.paperTitle}>{title}</span>
        <ChevronDownIcon className={styles.paperSwitchChevron} />
      </button>
      <PaperSwitchMenu />
    </div>
  );
}
