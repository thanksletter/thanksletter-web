import { NoteDialog } from '../note-dialog/note-dialog';
import { PaperBlockDialog } from '../paper-block/paper-block-dialog';
import { PaperCreateDialog } from '../paper-create/paper-create-dialog';
import { PaperInvitesDialog } from '../paper-invites/paper-invites-dialog';
import { MemberConfirmDialogs } from '../paper-members/member-confirm-dialogs';
import { PaperMembersDialog } from '../paper-members/paper-members-dialog';
import { PaperReportDialog } from '../paper-report/paper-report-dialog';
import { PaperReissueDialog } from '../paper-settings/paper-reissue-dialog';
import { PaperSettingsDialog } from '../paper-settings/paper-settings-dialog';
import { ProfileDialog } from '../profile-dialog/profile-dialog';
import { SharePromptDialog } from '../share-prompt/share-prompt-dialog';

export function RollingDialogs() {
  return (
    <>
      <ProfileDialog />
      <NoteDialog />
      <PaperReportDialog />
      <PaperBlockDialog />
      <PaperCreateDialog />
      <PaperSettingsDialog />
      <PaperReissueDialog />
      <PaperMembersDialog />
      <MemberConfirmDialogs />
      <PaperInvitesDialog />
      <SharePromptDialog />
    </>
  );
}
