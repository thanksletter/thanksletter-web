import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { MembersButton } from './members-button';
import { MembersMenu } from './members-menu';

export function MembersPicker() {
  const { menus, members, presence } = useRollingContext();
  const { bindMembers } = menus;
  return (
    <div className={styles.paperMembersWrap} ref={bindMembers} hidden={!members.group}>
      {members.group && presence && (
        <>
          <MembersButton presence={presence} />
          <MembersMenu group={members.group} presence={presence} />
        </>
      )}
    </div>
  );
}
