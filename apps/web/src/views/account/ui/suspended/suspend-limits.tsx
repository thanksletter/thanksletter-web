import { AddFriendIcon, MailIcon, NoteFoldIcon, ReplyIcon } from '@thanksletter/ui';

import styles from '../account.module.scss';
import { LoseItem } from '../shared/lose-item';

const LIMITS = [
  { label: '편지 보내기', icon: <MailIcon /> },
  { label: '답장 쓰기', icon: <ReplyIcon /> },
  { label: '친구 요청', icon: <AddFriendIcon /> },
  { label: '포스트잇 붙이기', icon: <NoteFoldIcon /> },
];

export function SuspendLimits() {
  return (
    <>
      <ul className={styles.suspendLimits}>
        {LIMITS.map((limit) => (
          <LoseItem key={limit.label} className={styles.suspendLimit} icon={limit.icon}>
            {limit.label}
          </LoseItem>
        ))}
      </ul>
      <p className={styles.accountHint}>
        편지함, 롤링 페이퍼, 친구 같은 서비스 화면에도 들어갈 수 없어요.
      </p>
    </>
  );
}
