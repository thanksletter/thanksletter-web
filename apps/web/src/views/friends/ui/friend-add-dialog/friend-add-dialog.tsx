'use client';

import { CopyFallback } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import { FriendIdForm, IdConfirmDialog, IdResultDialog } from '@/features/send-friend-request';
import { InviteLinkBox } from '@/features/share-invite';

import type { FriendAdd } from '../../model/use-friend-add';
import { Notice } from '../common/notice';
import styles from '../friends-page.module.scss';
import { FriendAddHead } from './friend-add-head';

type FriendAddDialogProps = { add: FriendAdd };

export function FriendAddDialog({ add }: FriendAddDialogProps) {
  const { invite, idRequest } = add;
  const { bindFallback, fallbackShown, url } = invite;
  return (
    <>
      <Layer open={add.open} onClose={add.close} aria-labelledby="friend-add-title">
        <Sheet className={styles.friendAddSheet}>
          <FriendAddHead onClose={add.close} />
          <InviteLinkBox
            invite={invite}
            code={add.code ?? ''}
            labelClassName={styles.friendAddLabel}
          />
          <FriendIdForm idRequest={idRequest} labelClassName={styles.friendAddLabel} />
          <Notice text={invite.notice} className={styles.friendAddNotice} />
          <CopyFallback
            ref={bindFallback}
            aria-label="초대 링크"
            value={fallbackShown ? url : ''}
            hidden={!fallbackShown}
          />
        </Sheet>
      </Layer>
      <IdResultDialog
        open={idRequest.resultOpen}
        result={idRequest.result}
        onClose={idRequest.closeResult}
      />
      <IdConfirmDialog
        open={idRequest.confirmOpen}
        name={idRequest.person?.name ?? ''}
        onClose={idRequest.closeConfirm}
        onConfirm={idRequest.confirm}
      />
    </>
  );
}
