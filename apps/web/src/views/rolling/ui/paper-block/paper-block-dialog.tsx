import { BlockDialog } from '@/features/block-user';

import { blockText } from '../../model/paper-texts';
import { useRollingContext } from '../../model/rolling-context';

export function PaperBlockDialog() {
  const { dialogs, actions, state } = useRollingContext();
  return (
    <BlockDialog
      open={dialogs.dialog === 'block'}
      name={actions.detail?.author ?? '지민'}
      onClose={() => dialogs.closeDialog('block')}
      onConfirm={actions.confirmBlock}
      body={blockText(state.access.group !== null)}
      titleId="paper-block-title"
    />
  );
}
