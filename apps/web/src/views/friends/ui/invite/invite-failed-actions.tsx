import { Button } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from './invite-page.module.scss';

type InviteFailedActionsProps = { onRetry: () => void };

export function InviteFailedActions({ onRetry }: InviteFailedActionsProps) {
  return (
    <div className={cx(styles.inviteActions, styles.inviteFailed)}>
      <Button variant="primary" block onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  );
}
