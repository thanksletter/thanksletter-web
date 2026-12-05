import type { MemberItem, MembersDialogClasses } from '../model/member-item';
import { MemberList } from './member-list';

type InviteSectionProps = {
  hidden: boolean;
  invitable: MemberItem[];
  classes: MembersDialogClasses;
};

export function InviteSection({ hidden, invitable, classes }: InviteSectionProps) {
  return (
    <div hidden={hidden}>
      <p className={classes.label}>초대할 수 있는 친구</p>
      <MemberList members={invitable} classes={classes} />
    </div>
  );
}
