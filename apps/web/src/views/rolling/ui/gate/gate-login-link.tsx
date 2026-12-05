import { buttonClass } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { returnAfterLogin } from '@/features/login';
import { routes } from '@/shared/config/routes';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

type GateLoginLinkProps = { hidden: boolean };

export function GateLoginLink({ hidden }: GateLoginLinkProps) {
  const { ready } = useRollingContext();
  const href = ready
    ? `${routes.login}?next=${encodeURIComponent(`${location.pathname}${location.search}`)}`
    : routes.login;
  return (
    <Link
      className={cx(buttonClass({ variant: 'kakao', block: true }), styles.paperGateLogin)}
      href={href}
      hidden={hidden}
      onClick={() => returnAfterLogin(location.href)}
    >
      카카오로 시작하기
    </Link>
  );
}
