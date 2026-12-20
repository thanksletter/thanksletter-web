'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react';

import type { Letter } from '@/entities/letter';

import { type MenuPosition, placeItemMenu } from '../../model/item-menu-position';
import { useLetterboxContext } from '../../model/letterbox-context';
import styles from '../letterbox.module.scss';
import { MenuItem } from '../reader/menu-item';

type ReceivedItemMenuProps = { letter: Letter; unread: boolean };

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

export function ReceivedItemMenu({ letter, unread }: ReceivedItemMenuProps) {
  const { itemMenu } = useLetterboxContext();
  const { ref, style } = useMenuPosition();
  return (
    <div
      ref={ref}
      className={cx(styles.giftMenuList, styles.inboxItemMenu)}
      style={style}
      role="menu"
      aria-label={`${letter.from.name} 님의 편지`}
    >
      <MenuItem onClick={() => itemMenu.choose('remove', letter)}>삭제</MenuItem>
      <MenuItem onClick={() => itemMenu.choose(unread ? 'read' : 'unread', letter)}>
        {unread ? '읽음 처리' : '안 읽음 처리'}
      </MenuItem>
      <MenuItem
        className={cx(ui.danger, styles.giftDanger)}
        hidden={!letter.from.uid}
        onClick={() => itemMenu.choose('block', letter)}
      >
        차단
      </MenuItem>
    </div>
  );
}
