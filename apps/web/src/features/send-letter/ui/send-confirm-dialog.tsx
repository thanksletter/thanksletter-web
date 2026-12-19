'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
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
        <p className={ui.sheetBody}>보낸 편지는 수정할 수 없어요.</p>
        <ConfirmRecipientCard
          recipient={recipient}
          disabled={sending}
          onChange={onChangeRecipient}
        />
        <SendErrorMessage message={sender.sendError} />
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
