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
  return (
    <div className={styles.toast} role="status">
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
