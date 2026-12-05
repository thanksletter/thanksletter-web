'use client';

import { ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import { ConsentItem } from './consent-item';
import styles from './consent-sheet.module.scss';

export type ConsentLink = { href: string; label: string };

type ConsentSheetProps = {
  open: boolean;
  onClose: () => void;
  onAgree: () => void;
  titleId: string;
  title: ReactNode;
  items: ConsentLink[];
};

export function ConsentSheet({ open, onClose, onAgree, titleId, title, items }: ConsentSheetProps) {
  return (
    <Layer open={open} onClose={onClose} aria-labelledby={titleId}>
      <Sheet panel className={styles.consentSheet}>
        <h2 className={styles.consentTitle} id={titleId}>
          {title}
        </h2>
        <ul className={styles.consentList}>
          {items.map((item) => (
            <ConsentItem key={item.label} href={item.href} label={item.label} />
          ))}
        </ul>
        <div className={cx(ui.dock, styles.dock, styles.consentDock)}>
          <button className={cx(ui.btn, ui.block, ui.primary)} type="button" onClick={onAgree}>
            동의하기
          </button>
          <button className={styles.consentClose} type="button" onClick={onClose}>
            닫기
          </button>
        </div>
      </Sheet>
    </Layer>
  );
}
