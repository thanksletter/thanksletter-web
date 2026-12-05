import { Button } from '@thanksletter/ui';

import styles from '../friends-page.module.scss';

type RequestActionsProps = { onAccept: () => void; onReject: () => void };

export function RequestActions({ onAccept, onReject }: RequestActionsProps) {
  return (
    <span className={styles.peopleRequestActions}>
      <Button variant="ghost" size="small" className={styles.requestReject} onClick={onReject}>
        거절
      </Button>
      <Button variant="primary" size="small" className={styles.requestAccept} onClick={onAccept}>
        수락
      </Button>
    </span>
  );
}
