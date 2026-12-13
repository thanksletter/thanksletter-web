import type { MemberItem, MembersDialogClasses } from '../model/member-item';
import { MemberRow } from './member-row';

type MemberListProps = { members: MemberItem[]; classes: MembersDialogClasses };

export function MemberList({ members, classes }: MemberListProps) {
  return (
    <div className={classes.list}>
      {members.map((member) => (
        <MemberRow
          key={member.key}
          member={member}
          rowClassName={classes.row}
          nameClassName={classes.name}
        />
      ))}
    </div>
  );
}
