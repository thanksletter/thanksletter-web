import { Button, buttonClass, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import styles from './invite-page.module.scss';

type InviteAskActionsProps = {
  signedIn: boolean;
  pending: boolean;
  loginHref: string;
  onAccept: () => void;
  onLogin: () => void;
};

export function InviteAskActions({
  signedIn,
  pending,
  loginHref,
  onAccept,
  onLogin,
}: InviteAskActionsProps) {
  return (
    <div className={cx(styles.inviteActions, styles.inviteAsk)}>
      <Button variant="primary" block hidden={!signedIn} disabled={pending} onClick={onAccept}>
        친구 맺기
      </Button>
      <Link
        className={buttonClass({ variant: 'kakao', block: true })}
        href={loginHref}
        hidden={signedIn}
        onClick={onLogin}
      >
        카카오로 시작하고 친구 맺기
      </Link>
      <Link className={cx(ui.link, styles.inviteLater)} href={routes.home}>
        다음에 할게요
      </Link>
    </div>
  );
}
