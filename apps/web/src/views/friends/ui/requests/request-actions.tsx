import { Button } from '@thanksletter/ui';

import styles from '../friends-page.module.scss';

type RequestActionsProps = { busy: boolean; onAccept: () => void; onReject: () => void };

export function RequestActions({ busy, onAccept, onReject }: RequestActionsProps) {
  return (
    <span className={styles.peopleRequestActions}>
      <Button
        variant="ghost"
        size="small"
        className={styles.requestReject}
        disabled={busy}
        onClick={onReject}
      >
        거절
      </Button>
      <Button
        variant="primary"
        size="small"
        className={styles.requestAccept}
        disabled={busy}
        onClick={onAccept}
      >
        수락
      </Button>
    </span>
  );
}
