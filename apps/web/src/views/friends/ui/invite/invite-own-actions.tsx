import { Button, CopyFallback } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { InviteCopy } from '@/features/share-invite';

import styles from './invite-page.module.scss';

type InviteOwnActionsProps = { copy: InviteCopy };

export function InviteOwnActions({ copy }: InviteOwnActionsProps) {
  const { bindFallback, fallbackShown, url } = copy;
  return (
    <div className={cx(styles.inviteActions, styles.inviteOwn)}>
      <Button variant="primary" block onClick={() => void copy.copy()}>
        링크 복사
      </Button>
      <p className={styles.inviteCopied} role="status" hidden={!copy.status}>
        {copy.status}
      </p>
      <CopyFallback
        ref={bindFallback}
        aria-label="초대 링크"
        value={fallbackShown ? url() : ''}
        hidden={!fallbackShown}
      />
    </div>
  );
}
