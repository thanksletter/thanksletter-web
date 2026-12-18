import { useEffect, useRef } from 'react';

import styles from './ui.module.scss';

export type ToastState = {
  text: string;
  actionLabel?: string;
  onAction?: () => void;
  key: number;
};

type ToastViewProps = {
  toast: ToastState;
  onDone: () => void;
};

export function ToastView({ toast, onDone }: ToastViewProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.showPopover();
  }, []);

  return (
    <div ref={ref} className={styles.toast} role="status" popover="manual">
      <span className={styles.toastText}>{toast.text}</span>
      {toast.onAction && (
        <button
          className={styles.toastAction}
          type="button"
          onClick={() => {
            const action = toast.onAction;
            onDone();
            action?.();
          }}
        >
          {toast.actionLabel}
        </button>
      )}
    </div>
  );
}
