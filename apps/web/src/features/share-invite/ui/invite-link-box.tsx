import { CopyIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import type { InviteLinkState } from '../model/use-invite-link';
import styles from './invite-link-box.module.scss';

type InviteLinkBoxProps = {
  invite: InviteLinkState;
  code: string | null;
  failed: boolean;
  onRetry: () => void;
  labelClassName: string;
};

const LOADING = '초대 링크를 불러오고 있어요.';
const FAILED = '초대 링크를 불러오지 못했어요. 다시 시도';

export function InviteLinkBox({
  invite,
  code,
  failed,
  onRetry,
  labelClassName,
}: InviteLinkBoxProps) {
  const pendingText = failed ? FAILED : LOADING;
  return (
    <div className={styles.box}>
      <div className={styles.top}>
        <p className={cx(labelClassName, styles.label)}>내 초대 링크</p>
      </div>
      <button
        className={styles.link}
        type="button"
        aria-label={code === null ? pendingText : '초대 링크 복사'}
        disabled={code === null && !failed}
        onClick={code === null ? onRetry : () => void invite.copy()}
      >
        <span className={styles.url}>{code === null ? pendingText : invite.display}</span>
        {code !== null && <CopyIcon className={styles.icon} />}
      </button>
      <p className={styles.meta}>
        링크를 받은 사람이 로그인한 뒤 친구 맺기를 누르면 친구가 돼요.{' '}
        {code !== null && (
          <Link
            className={cx(ui.link, styles.preview)}
            href={`${routes.friendsInvite}?code=${code}&preview`}
          >
            미리 보기
          </Link>
        )}
      </p>
    </div>
  );
}
