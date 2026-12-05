import type { ReactNode, Ref } from 'react';

import { Button, type ButtonVariant } from './button';
import { Dock } from './dock';
import { DockRow } from './dock-row';

type ConfirmDockProps = {
  confirmLabel: ReactNode;
  cancelLabel?: ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
  cancelDisabled?: boolean;
  confirmRef?: Ref<HTMLButtonElement>;
  onCancel: () => void;
  onConfirm: () => void;
  className?: string;
  children?: ReactNode;
};

export function ConfirmDock({
  confirmLabel,
  cancelLabel = '취소',
  variant,
  disabled,
  cancelDisabled,
  confirmRef,
  onCancel,
  onConfirm,
  className,
  children,
}: ConfirmDockProps) {
  return (
    <Dock className={className}>
      <DockRow>
        <Button variant="ghost" disabled={cancelDisabled} onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button ref={confirmRef} variant={variant} disabled={disabled} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </DockRow>
      {children}
    </Dock>
  );
}
