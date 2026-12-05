import { NoteDialog } from '../note-dialog/note-dialog';
import { PaperBlockDialog } from '../paper-block/paper-block-dialog';
import { PaperCreateDialog } from '../paper-create/paper-create-dialog';
import { PaperMembersDialog } from '../paper-members/paper-members-dialog';
import { PaperReportDialog } from '../paper-report/paper-report-dialog';
import { PaperSettingsDialog } from '../paper-settings/paper-settings-dialog';
import { ProfileDialog } from '../profile-dialog/profile-dialog';

export function RollingDialogs() {
  return (
    <>
      <ProfileDialog />
      <NoteDialog />
      <PaperReportDialog />
      <PaperBlockDialog />
      <PaperCreateDialog />
      <PaperSettingsDialog />
      <PaperMembersDialog />
    </>
  );
}
