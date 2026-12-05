import { buttonClass } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import styles from './invite-page.module.scss';

type InviteDoneActionsProps = { preview: boolean };

export function InviteDoneActions({ preview }: InviteDoneActionsProps) {
  return (
    <div className={cx(styles.inviteActions, styles.inviteDone)}>
      <Link className={buttonClass({ block: true })} href={routes.friends} hidden={preview}>
        친구 목록 보기
      </Link>
    </div>
  );
}
