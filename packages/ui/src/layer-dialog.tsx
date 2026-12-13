'use client';

import { classNames } from '@thanksletter/utils';
import { type ComponentPropsWithoutRef, type ReactNode, useEffect, useRef } from 'react';

import styles from './ui.module.scss';

type LayerProps = Omit<ComponentPropsWithoutRef<'dialog'>, 'open'> & {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function Layer({ open, onClose, className, children, ...props }: LayerProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) onClose();
    };
    dialog.addEventListener('click', onBackdrop);
    return () => dialog.removeEventListener('click', onBackdrop);
  }, [onClose]);

  return (
    <dialog {...props} ref={ref} className={classNames(styles.layer, className)} onClose={onClose}>
      {children}
    </dialog>
  );
}
