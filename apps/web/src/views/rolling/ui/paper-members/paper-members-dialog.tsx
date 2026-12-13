import { MembersDialog } from '@/features/manage-paper-members';

import { memberItems } from '../../model/member-items';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

const CLASSES = {
  label: styles.paperGroupLabel,
  list: styles.paperMemberList,
  row: styles.paperMember,
  name: styles.paperMemberName,
};

export function PaperMembersDialog() {
  const { dialogs, members, state } = useRollingContext();
  const items = memberItems(members, state.userName);
  return (
    <MembersDialog
      open={dialogs.dialog === 'members'}
      onClose={() => dialogs.closeDialog('members')}
      group={members.group}
      manage={members.manage}
      members={items.members}
      invitable={items.invitable}
      onLeave={members.leave}
      classes={CLASSES}
    />
  );
}
