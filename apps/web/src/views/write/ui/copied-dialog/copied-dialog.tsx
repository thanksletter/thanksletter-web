'use client';

import { ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

import { routes } from '@/shared/config/routes';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';

type CopiedDialogProps = { onRestart: () => void };

export function CopiedDialog({ onRestart }: CopiedDialogProps) {
  const { sender, share } = useComposerContext();
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = () => share.setCopiedOpen(false);

  useEffect(() => {
    if (share.copiedOpen) closeRef.current?.focus();
  }, [share.copiedOpen]);

  return (
    <Layer
      className={styles.composerPopup}
      open={share.copiedOpen}
      onClose={close}
      aria-labelledby="copied-title"
    >
      <Sheet center className={styles.sheet}>
        <h2 className={ui.sheetTitle} id="copied-title">
          링크를 복사했어요
        </h2>
        <p className={ui.sheetBody}>
          <span>{sender.sentName}</span>에게 링크를 보내 편지를 전해 주세요.
        </p>
        <div className={cx(ui.dock, styles.dock)}>
          <div className={ui.dockRow}>
            <button ref={closeRef} className={cx(ui.btn, ui.ghost)} type="button" onClick={close}>
              닫기
            </button>
            <Link className={cx(ui.btn, ui.primary)} href={routes.write} onClick={onRestart}>
              한 통 더 쓰기
            </Link>
          </div>
        </div>
      </Sheet>
    </Layer>
  );
}
