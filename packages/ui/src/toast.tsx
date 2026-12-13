'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { type ToastState, ToastView } from './toast-view';

const SHOW_MS = 5000;

type ToastApi = {
  show: (text: string, actionLabel?: string, onAction?: () => void) => void;
  hide: () => void;
};

const ToastContext = createContext<ToastApi | null>(null);

type ToastProviderProps = {
  children: ReactNode;
};

export function ToastProvider({ children }: ToastProviderProps) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback<ToastApi['show']>(
    (text, actionLabel, onAction) => {
      clearTimeout(timer.current);
      setToast({ text, actionLabel, onAction, key: Date.now() });
      timer.current = setTimeout(hide, SHOW_MS);
    },
    [hide],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  const api = useMemo(() => ({ show, hide }), [show, hide]);

  return (
    <ToastContext value={api}>
      {children}
      {toast && <ToastView key={toast.key} toast={toast} onDone={hide} />}
    </ToastContext>
  );
}

export function useToast() {
  const api = useContext(ToastContext);
  if (!api) throw new Error('ToastProvider 안에서 사용합니다.');
  return api;
}
