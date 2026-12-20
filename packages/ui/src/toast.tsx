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
const ACTION_SHOW_MS = 10_000;

type ToastApi = {
  show: (text: string, actionLabel?: string, onAction?: () => void, onExpire?: () => void) => void;
  hide: () => void;
};

const ToastContext = createContext<ToastApi | null>(null);

type ToastProviderProps = {
  children: ReactNode;
};

export function ToastProvider({ children }: ToastProviderProps) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const expire = useRef<(() => void) | undefined>(undefined);

  const settle = useCallback(() => {
    const pending = expire.current;
    expire.current = undefined;
    pending?.();
  }, []);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
    settle();
  }, [settle]);

  const show = useCallback<ToastApi['show']>(
    (text, actionLabel, onAction, onExpire) => {
      clearTimeout(timer.current);
      settle();
      expire.current = onExpire;
      setToast({ text, actionLabel, onAction, key: Date.now() });
      timer.current = setTimeout(hide, onAction ? ACTION_SHOW_MS : SHOW_MS);
    },
    [hide, settle],
  );

  useEffect(() => {
    window.addEventListener('pagehide', settle);
    return () => {
      window.removeEventListener('pagehide', settle);
      clearTimeout(timer.current);
      settle();
    };
  }, [settle]);

  const runAction = useCallback(() => {
    const action = toast?.onAction;
    expire.current = undefined;
    hide();
    action?.();
  }, [toast, hide]);

  const api = useMemo(() => ({ show, hide }), [show, hide]);

  return (
    <ToastContext value={api}>
      {children}
      {toast && <ToastView key={toast.key} toast={toast} onAction={runAction} />}
    </ToastContext>
  );
}

export function useToast() {
  const api = useContext(ToastContext);
  if (!api) throw new Error('ToastProvider 안에서 사용합니다.');
  return api;
}
