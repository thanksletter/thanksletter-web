import { classNames as cx } from '@thanksletter/utils';

import type { RollingGroup } from '@/entities/rolling-paper';

import type { Presence } from '../../model/paper-presence';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { MembersMenuRow } from './members-menu-row';

type MembersMenuProps = { group: RollingGroup; presence: Presence };

export function MembersMenu({ group, presence }: MembersMenuProps) {
  const { menus, share, members, paperCursors } = useRollingContext();
  return (
    <div
      className={cx(styles.paperSwitchMenu, styles.paperMembersMenu)}
      role="menu"
      hidden={!menus.membersMenu}
    >
      <p className={styles.paperMembersHead}>
        멤버 {presence.members.length}명
        {paperCursors.live ? ` · ${presence.viewing}명 보는 중` : ''}
      </p>
      <div className={cx(styles.paperSwitchList, styles.paperMembersList)}>
        {presence.members.map((member) => (
          <MembersMenuRow key={member.id} member={member} live={paperCursors.live} />
        ))}
      </div>
      <button
        className={styles.paperSwitchCreate}
        type="button"
        role="menuitem"
        onClick={() => {
          menus.setMembersMenu(false);
          share.copy();
        }}
      >
        초대 링크 복사
      </button>
      <button
        className={cx(styles.paperSwitchCreate, styles.paperMembersManage)}
        type="button"
        role="menuitem"
        onClick={members.openManage}
      >
        {group.owner === 'mine' ? '멤버 초대와 관리' : '그룹 나가기'}
      </button>
    </div>
  );
}
