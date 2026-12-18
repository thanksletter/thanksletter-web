import { InviteSentDialog, KickDialog } from '@/features/manage-paper-members';

import { useRollingContext } from '../../model/rolling-context';

export function MemberConfirmDialogs() {
  const { members } = useRollingContext();
  return (
    <>
      <InviteSentDialog
        name={members.invitedName}
        onCancelInvite={members.cancelSentInvite}
        onClose={members.closeConfirm}
      />
      <KickDialog
        name={members.kickName}
        onConfirm={members.confirmKick}
        onClose={members.closeConfirm}
      />
    </>
  );
}
