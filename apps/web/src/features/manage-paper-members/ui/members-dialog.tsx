import { Button, Dock, DockRow, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import type { RollingGroup } from '@/entities/rolling-paper';

import type { MemberItem, MembersDialogClasses } from '../model/member-item';
import { InviteSection } from './invite-section';
import { MemberList } from './member-list';
import styles from './members-dialog.module.scss';

type MembersDialogProps = {
  open: boolean;
  onClose: () => void;
  group: RollingGroup | null;
  manage: boolean;
  members: MemberItem[];
  invitable: MemberItem[];
  onLeave: () => void;
  classes: MembersDialogClasses;
};

export function MembersDialog(props: MembersDialogProps) {
  const { open, onClose, group, manage, members, invitable, onLeave, classes } = props;
  return (
    <Layer open={open} onClose={onClose} aria-labelledby="members-title">
      <Sheet panel className={styles.paperMembersSheet}>
        <h2 className={ui.sheetTitle} id="members-title">
          {group ? `${group.name} 멤버 ${group.members.length}명` : ''}
        </h2>
        <div className={styles.paperMembersScroll}>
          <MemberList members={members} classes={classes} />
          <InviteSection
            hidden={!manage || invitable.length === 0}
            invitable={invitable}
            classes={classes}
          />
        </div>
        <Dock className={styles.paperDock}>
          <DockRow>
            <Button variant="ghost" hidden={manage} onClick={onLeave}>
              그룹 나가기
            </Button>
            <Button onClick={onClose}>닫기</Button>
          </DockRow>
        </Dock>
      </Sheet>
    </Layer>
  );
}
