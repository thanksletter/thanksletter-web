'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { useEffect, useRef } from 'react';

import { useComposerContext } from '../../model/composer-context';

export function LeaveDialog() {
  const { leaveOpen, closeLeave, resetComposer } = useComposerContext();
  const stayRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (leaveOpen) stayRef.current?.focus();
  }, [leaveOpen]);

  return (
    <Layer
      open={leaveOpen}
      onClose={closeLeave}
      aria-labelledby="leave-title"
      aria-describedby="leave-body"
    >
      <Sheet>
        <h2 className={ui.sheetTitle} id="leave-title">
          편지 쓰기를 그만둘까요?
        </h2>
        <p className={ui.sheetBody} id="leave-body">
          지금 나가면 작성한 내용은 저장되지 않아요.
        </p>
        <ConfirmDock
          cancelLabel="나가기"
          confirmLabel="계속 쓰기"
          confirmRef={stayRef}
          onCancel={resetComposer}
          onConfirm={closeLeave}
        />
      </Sheet>
    </Layer>
  );
}
