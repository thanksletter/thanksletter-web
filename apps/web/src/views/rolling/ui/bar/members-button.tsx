import { ChevronDownIcon } from '@thanksletter/ui';

import type { RollingGroup } from '@/entities/rolling-paper';

import { personOf } from '../../model/people';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { MemberFace } from './member-face';

type MembersButtonProps = { group: RollingGroup };

export function MembersButton({ group }: MembersButtonProps) {
  const { menus, state } = useRollingContext();
  const { bindMembersButton } = menus;
  return (
    <button
      className={styles.paperMembers}
      type="button"
      aria-haspopup="menu"
      aria-expanded={menus.membersMenu}
      ref={bindMembersButton}
      onClick={() => menus.setMembersMenu(!menus.membersMenu)}
    >
      <span className={styles.paperMembersFaces}>
        {group.members.slice(0, 3).map((id) => (
          <MemberFace key={id} person={personOf(id, state.userName)} />
        ))}
      </span>
      <span>{group.members.length}명</span>
      <ChevronDownIcon className={styles.paperMembersChevron} />
    </button>
  );
}
