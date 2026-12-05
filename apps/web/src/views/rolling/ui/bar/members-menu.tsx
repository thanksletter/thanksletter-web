import { classNames as cx } from '@thanksletter/utils';

import type { RollingGroup } from '@/entities/rolling-paper';

import { personOf } from '../../model/people';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { MembersMenuRow } from './members-menu-row';

type MembersMenuProps = { group: RollingGroup };

export function MembersMenu({ group }: MembersMenuProps) {
  const { menus, state, share, members } = useRollingContext();
  return (
    <div
      className={cx(styles.paperSwitchMenu, styles.paperMembersMenu)}
      role="menu"
      hidden={!menus.membersMenu}
    >
      <div className={styles.paperSwitchList}>
        {group.members.map((id) => (
          <MembersMenuRow
            key={id}
            person={personOf(id, state.userName)}
            maker={id === group.owner}
          />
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
