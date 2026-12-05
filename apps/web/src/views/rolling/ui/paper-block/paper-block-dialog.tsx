import { BlockDialog } from '@/features/block-user';

import { useRollingContext } from '../../model/rolling-context';

const PAPER_BLOCK_BODY =
  '이 사람의 포스트잇이 내 롤링 페이퍼에서 모두 사라지고, 앞으로 내 롤링 페이퍼에 붙일 수 없어요. 내 정보의 차단 관리에서 해제할 수 있어요.';

export function PaperBlockDialog() {
  const { dialogs, actions } = useRollingContext();
  return (
    <BlockDialog
      open={dialogs.dialog === 'block'}
      name={actions.detail?.author ?? '지민'}
      onClose={() => dialogs.closeDialog('block')}
      onConfirm={actions.confirmBlock}
      body={PAPER_BLOCK_BODY}
      titleId="paper-block-title"
    />
  );
}
