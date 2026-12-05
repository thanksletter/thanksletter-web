import { classNames as cx } from '@thanksletter/utils';
import { type ReactNode } from 'react';

import styles from '../letterbox.module.scss';

type InboxLabelProps = { received?: boolean; hidden: boolean; children: ReactNode };

export function InboxLabel({ received, hidden, children }: InboxLabelProps) {
  return (
    <p className={cx(styles.inboxLabel, received && styles.inboxLabelReceived)} hidden={hidden}>
      {children}
    </p>
  );
}
