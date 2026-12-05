import { Button, Dock } from '@thanksletter/ui';

import styles from '../account.module.scss';

type SuspendActionsProps = { appealed: boolean; onAppeal: () => void; onLogout: () => void };

export function SuspendActions({ appealed, onAppeal, onLogout }: SuspendActionsProps) {
  return (
    <Dock className={styles.leaveDock}>
      <Button block disabled={appealed} onClick={onAppeal} data-ref="appeal-open">
        {appealed ? '이의 신청 완료' : '이의 신청하기'}
      </Button>
      <Button variant="ghost" block onClick={onLogout}>
        로그아웃
      </Button>
    </Dock>
  );
}
