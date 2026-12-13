import { BanIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../account.module.scss';
import { LeaveTitle } from '../shared/leave-title';

type SuspendHeadProps = { name: string };

export function SuspendHead({ name }: SuspendHeadProps) {
  return (
    <div className={styles.suspendHead}>
      <span className={cx(ui.stateMark, ui.rose, styles.suspendMark)}>
        <BanIcon />
      </span>
      <LeaveTitle>
        <b>{name}</b>님의
        <br />
        계정 이용이 정지됐어요
      </LeaveTitle>
      <p className={styles.suspendLead}>
        운영 정책을 위반한 기록이 확인되어 정지 기간 동안 서비스를 이용할 수 없어요.
      </p>
    </div>
  );
}
