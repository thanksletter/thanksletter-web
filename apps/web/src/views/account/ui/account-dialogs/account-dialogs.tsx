import { useState } from 'react';

import {
  IdDialog,
  IdTakenDialog,
  NameDialog,
  StatusDialog,
  type useProfile,
  type useUserId,
} from '@/features/edit-profile';
import { LogoutDialog } from '@/features/logout';

import type { AccountDialogName } from '../../model/account-dialog';
import type { useDialog } from '../../model/use-dialog';

type AccountDialogsProps = {
  dialog: ReturnType<typeof useDialog<AccountDialogName>>;
  profile: ReturnType<typeof useProfile>;
  account: ReturnType<typeof useUserId>;
  onLogout: () => void;
};

export function AccountDialogs({ dialog, profile, account, onLogout }: AccountDialogsProps) {
  const [selectSignal, setSelectSignal] = useState(0);
  const closeTaken = () => {
    account.clearTaken();
    setSelectSignal((count) => count + 1);
  };
  return (
    <>
      <StatusDialog
        key={`status-${dialog.opened}`}
        open={dialog.current === 'status'}
        initial={profile.status}
        onSave={profile.saveStatus}
        onClose={dialog.close}
      />
      <NameDialog
        key={`name-${dialog.opened}`}
        open={dialog.current === 'name'}
        initial={profile.name}
        onSave={profile.saveName}
        onClose={dialog.close}
      />
      <IdDialog
        key={`id-${dialog.opened}`}
        open={dialog.current === 'id'}
        initial={account.userId}
        readLock={account.readLock}
        selectSignal={selectSignal}
        canSave={account.canSave}
        onSave={account.save}
        onClose={dialog.close}
      />
      <IdTakenDialog takenId={account.takenId} onClose={closeTaken} />
      <LogoutDialog
        open={dialog.current === 'logout'}
        onConfirm={onLogout}
        onClose={dialog.close}
      />
    </>
  );
}
