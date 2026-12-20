import { AddFriendIcon, CheckIcon } from '@thanksletter/ui';

import type { PresenceMember } from '../../model/paper-presence';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

type MemberFriendButtonProps = { member: PresenceMember };

export function MemberFriendButton({ member }: MemberFriendButtonProps) {
  const { memberFriends } = useRollingContext();
  const status = memberFriends.statusOf(member);
  if (status === 'none') return null;
  const requested = status === 'requested';
  const label = requested ? '친구 요청함' : '친구 추가';
  return (
    <button
      className={styles.paperMembersAdd}
      type="button"
      role="menuitem"
      title={label}
      aria-label={`${member.name} ${label}`}
      disabled={requested || memberFriends.busy(member.id)}
      onClick={() => memberFriends.request(member)}
    >
      {requested ? <CheckIcon /> : <AddFriendIcon />}
    </button>
  );
}
