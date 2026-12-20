import { ReissueLinkDialog } from '@/features/manage-share-link';

import { useRollingContext } from '../../model/rolling-context';

export function PaperReissueDialog() {
  const { dialogs, shareLink, state } = useRollingContext();
  const back = () => dialogs.openDialog('background');
  return (
    <ReissueLinkDialog
      open={dialogs.dialog === 'reissue'}
      group={state.access.group !== null}
      onClose={back}
      onConfirm={() => shareLink.reissue(back)}
    />
  );
}
