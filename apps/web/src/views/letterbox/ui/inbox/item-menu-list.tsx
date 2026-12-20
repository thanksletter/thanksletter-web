'use client';

import { classNames as cx } from '@thanksletter/utils';
import { type CSSProperties, type ReactNode, useLayoutEffect, useRef, useState } from 'react';

import { type MenuPosition, placeItemMenu } from '../../model/item-menu-position';
import styles from '../letterbox.module.scss';

type ItemMenuListProps = { label: string; children: ReactNode };

function useMenuPosition() {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  useLayoutEffect(() => {
    const menu = ref.current;
    const item = menu?.parentElement;
    if (!menu || !item) return;
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    setPosition(
      placeItemMenu(item.getBoundingClientRect(), menu.getBoundingClientRect(), viewport),
    );
  }, []);
  const style: CSSProperties = position
    ? { top: position.top, left: position.left }
    : { visibility: 'hidden' };
  return { ref, style };
}

export function ItemMenuList({ label, children }: ItemMenuListProps) {
  const { ref, style } = useMenuPosition();
  return (
    <div
      ref={ref}
      className={cx(styles.giftMenuList, styles.inboxItemMenu)}
      style={style}
      role="menu"
      aria-label={label}
    >
      {children}
    </div>
  );
}
