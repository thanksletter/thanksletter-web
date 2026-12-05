import { CopyIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import type { InviteLinkState } from '../model/use-invite-link';
import styles from './invite-link-box.module.scss';

type InviteLinkBoxProps = { invite: InviteLinkState; code: string; labelClassName: string };

export function InviteLinkBox({ invite, code, labelClassName }: InviteLinkBoxProps) {
  return (
    <div className={styles.box}>
      <div className={styles.top}>
        <p className={cx(labelClassName, styles.label)}>내 초대 링크</p>
        <button className={cx(ui.link, styles.renew)} type="button" onClick={invite.renew}>
          새 링크 만들기
        </button>
      </div>
      <button
        className={styles.link}
        type="button"
        aria-label="초대 링크 복사"
        onClick={() => void invite.copy()}
      >
        <span className={styles.url}>{invite.display}</span>
        <CopyIcon className={styles.icon} />
      </button>
      <p className={styles.meta}>
        링크를 받은 사람이 로그인한 뒤 친구 맺기를 누르면 친구가 돼요.{' '}
        <Link
          className={cx(ui.link, styles.preview)}
          href={`${routes.friendsInvite}?code=${code}&preview`}
        >
          미리 보기
        </Link>
      </p>
    </div>
  );
}
