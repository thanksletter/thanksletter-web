import { buttonClass } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import styles from './invite-page.module.scss';

type InviteFriendActionsProps = { onWrite: () => void };

export function InviteFriendActions({ onWrite }: InviteFriendActionsProps) {
  return (
    <div className={cx(styles.inviteActions, styles.inviteFriend)}>
      <Link className={buttonClass({ block: true })} href={routes.write} onClick={onWrite}>
        편지 쓰기
      </Link>
    </div>
  );
}
