import { buttonClass } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import styles from './invite-page.module.scss';

export function InviteInvalidActions() {
  return (
    <div className={cx(styles.inviteActions, styles.inviteInvalid)}>
      <Link className={buttonClass({ variant: 'ghost', block: true })} href={routes.home}>
        Thanks Letter 둘러보기
      </Link>
    </div>
  );
}
