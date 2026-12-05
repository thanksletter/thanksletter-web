import { CheckIcon, StateView } from '@thanksletter/ui';

import styles from '../account.module.scss';

type BlockedEmptyProps = { hidden: boolean };

export function BlockedEmpty({ hidden }: BlockedEmptyProps) {
  return (
    <StateView
      className={styles.accountEmpty}
      hidden={hidden}
      mark={<CheckIcon />}
      title="차단한 사람이 없어요"
    />
  );
}
