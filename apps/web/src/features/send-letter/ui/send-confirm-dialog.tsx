'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { classNames as cx } from '@thanksletter/utils';
import { useEffect, useRef } from 'react';

import type { LetterPerson } from '@/entities/letter';

import type { LetterSender } from '../model/use-send-letter';
import { ConfirmRecipientCard } from './confirm-recipient-card';
import { SendErrorMessage } from './send-error-message';

type SendConfirmDialogProps = {
  recipient: LetterPerson | null;
  sender: LetterSender;
  onSend: () => void;
  onChangeRecipient: () => void;
};

export function SendConfirmDialog({
  recipient,
  sender,
  onSend,
  onChangeRecipient,
}: SendConfirmDialogProps) {
  const sendRef = useRef<HTMLButtonElement>(null);
  const { confirmOpen, sending } = sender;

  useEffect(() => {
    if (confirmOpen) sendRef.current?.focus();
  }, [confirmOpen]);

  return (
    <Layer
      open={confirmOpen}
      onClose={sender.closeConfirm}
      onCancel={(event) => {
        if (sending) event.preventDefault();
      }}
      aria-labelledby="confirm-title"
    >
      <Sheet>
        <h2 className={ui.sheetTitle} id="confirm-title">
          {`${recipient?.name ?? ''}에게 보낼게요`}
        </h2>
        <p className={ui.sheetBody}>
          보낸 편지는 수정할 수 없어요. 필요하면 보낸 뒤 링크 공개를 중지할 수 있어요.
        </p>
        <ConfirmRecipientCard
          recipient={recipient}
          disabled={sending}
          onChange={onChangeRecipient}
        />
        <p className={cx(ui.note, ui.spaced)}>링크를 가진 사람은 누구나 편지를 확인할 수 있어요.</p>
        <SendErrorMessage hidden={!sender.sendError} />
        <ConfirmDock
          cancelLabel="수정하기"
          confirmLabel={sending ? '보내는 중' : '보내기'}
          cancelDisabled={sending}
          disabled={sending}
          confirmRef={sendRef}
          onCancel={sender.closeConfirm}
          onConfirm={onSend}
        />
      </Sheet>
    </Layer>
  );
}
