import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { classNames as cx } from '@thanksletter/utils';

import type { FriendRequest } from '@/entities/friend';

import { requestLead } from '../model/request-text';
import styles from './request-dialog.module.scss';
import { RequestFacts } from './request-facts';
import { RequestProfile } from './request-profile';

type RequestDialogProps = {
  open: boolean;
  request: FriendRequest | null;
  onClose: () => void;
  onDecide: (decision: 'accept' | 'reject' | 'block') => void;
};

export function RequestDialog({ open, request, onClose, onDecide }: RequestDialogProps) {
  return (
    <Layer open={open} onClose={onClose} aria-labelledby="request-title">
      <Sheet panel className={styles.sheet}>
        {request && <RequestProfile request={request} />}
        <p className={styles.lead}>{request ? requestLead(request) : ''}</p>
        {request && <RequestFacts request={request} />}
        <p className={styles.note}>수락하기 전에는 다른 친구 목록을 보여 주지 않아요.</p>
        <ConfirmDock
          confirmLabel="수락"
          cancelLabel="거절"
          onCancel={() => onDecide('reject')}
          onConfirm={() => onDecide('accept')}
        >
          <button
            className={cx(ui.link, styles.block)}
            type="button"
            onClick={() => onDecide('block')}
          >
            차단하기
          </button>
        </ConfirmDock>
      </Sheet>
    </Layer>
  );
}
