import { ui } from '@thanksletter/ui';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

type TakenLinksProps = { hidden: boolean; onHelp: () => void };

export function TakenLinks({ hidden, onHelp }: TakenLinksProps) {
  return (
    <p className={ui.note} hidden={hidden}>
      <Link className={ui.link} href={routes.login}>
        그 계정으로 다시 로그인
      </Link>{' '}
      ·{' '}
      <button className={ui.link} type="button" onClick={onHelp}>
        계정에 접근할 수 없나요?
      </button>
    </p>
  );
}
