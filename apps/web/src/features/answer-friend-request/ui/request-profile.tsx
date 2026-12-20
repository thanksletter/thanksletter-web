import { PersonAvatar, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { FriendRequest } from '@/entities/friend';

import styles from './request-dialog.module.scss';

type RequestProfileProps = { request: FriendRequest };

export function RequestProfile({ request }: RequestProfileProps) {
  return (
    <div className={styles.profile}>
      <PersonAvatar
        name={request.name}
        tone={request.tone}
        photo={request.photo}
        className={styles.avatar}
      />
      <div className={styles.who}>
        <h2 className={cx(ui.sheetTitle, styles.name)} id="request-title">
          {request.name}
        </h2>
        <p className={styles.uid}>{request.uid}</p>
      </div>
    </div>
  );
}
