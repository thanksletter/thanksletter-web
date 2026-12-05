import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { useEffect, useRef, useState } from 'react';

import { APPEAL_MIN_LENGTH } from '../model/appeal';
import { AppealField } from './appeal-field';

type AppealDialogProps = {
  open: boolean;
  onSubmit: (text: string) => boolean;
  onClose: () => void;
};

export function AppealDialog({ open, onSubmit, onClose }: AppealDialogProps) {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  return (
    <Layer open={open} onClose={onClose} data-name="appeal" aria-labelledby="appeal-title">
      <Sheet panel>
        <h2 className={ui.sheetTitle} id="appeal-title">
          이의 신청
        </h2>
        <p className={ui.sheetBody}>
          정지 결과가 잘못됐다고 생각하는 이유를 적어 주세요. 이의 신청은 정지 1건당 한 번만 할 수
          있어요.
        </p>
        <AppealField value={text} onChange={setText} inputRef={inputRef} />
        <ConfirmDock
          confirmLabel="제출하기"
          disabled={text.trim().length < APPEAL_MIN_LENGTH}
          onCancel={onClose}
          onConfirm={() => {
            if (onSubmit(text)) onClose();
          }}
        />
      </Sheet>
    </Layer>
  );
}
