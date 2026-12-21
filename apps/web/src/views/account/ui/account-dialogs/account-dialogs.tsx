import {
  NameDialog,
  StatusDialog,
  type StatusEditor,
  type useProfile,
} from '@/features/edit-profile';
import { LogoutDialog } from '@/features/logout';

import type { AccountDialogName } from '../../model/account-dialog';
import type { useDialog } from '../../model/use-dialog';

type AccountDialogsProps = {
  dialog: ReturnType<typeof useDialog<AccountDialogName>>;
  profile: ReturnType<typeof useProfile>;
  status: StatusEditor;
  onLogout: () => void;
};

export function AccountDialogs({ dialog, profile, status, onLogout }: AccountDialogsProps) {
  return (
    <>
      <StatusDialog
        key={`status-${dialog.opened}`}
        open={dialog.current === 'status'}
        initial={status.status}
        onSave={status.saveStatus}
        onClose={dialog.close}
      />
      <NameDialog
        key={`name-${dialog.opened}`}
        open={dialog.current === 'name'}
        initial={profile.name}
        onSave={profile.saveName}
        onClose={dialog.close}
      />
      <LogoutDialog
        open={dialog.current === 'logout'}
        onConfirm={onLogout}
        onClose={dialog.close}
      />
    </>
  );
}
