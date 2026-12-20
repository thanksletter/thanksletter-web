import { useCallback, useState } from 'react';

export type DialogName =
  | 'note'
  | 'profile'
  | 'report'
  | 'block'
  | 'group'
  | 'background'
  | 'reissue'
  | 'members'
  | 'invites';

export function useDialogs() {
  const [dialog, setDialog] = useState<DialogName | null>(null);
  const openDialog = useCallback((name: DialogName) => setDialog(name), []);
  const closeDialog = useCallback(
    (name?: DialogName) => setDialog((current) => (!name || current === name ? null : current)),
    [],
  );
  return { dialog, openDialog, closeDialog };
}

export type Dialogs = ReturnType<typeof useDialogs>;
