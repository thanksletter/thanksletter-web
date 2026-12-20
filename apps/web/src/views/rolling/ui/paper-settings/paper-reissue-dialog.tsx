import { ReissueLinkDialog } from '@/features/manage-share-link';

import { useRollingContext } from '../../model/rolling-context';

export function PaperReissueDialog() {
  const { dialogs, shareLink, state } = useRollingContext();
  const open = dialogs.dialog === 'reissue';
  const back = () => {
    if (open) dialogs.openDialog('background');
  };
  return (
    <ReissueLinkDialog
      open={open}
      group={state.access.group !== null}
      onClose={back}
      onConfirm={() => {
        shareLink.reissue();
        back();
      }}
    />
  );
}
