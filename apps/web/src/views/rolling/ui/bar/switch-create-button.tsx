import { PlusIcon } from '@thanksletter/ui';

import styles from '../rolling.module.scss';

type SwitchCreateButtonProps = { onClick: () => void };

export function SwitchCreateButton({ onClick }: SwitchCreateButtonProps) {
  return (
    <button className={styles.paperSwitchCreate} type="button" role="menuitem" onClick={onClick}>
      <PlusIcon className={styles.paperIcon} />
      롤링 페이퍼 만들기
    </button>
  );
}
