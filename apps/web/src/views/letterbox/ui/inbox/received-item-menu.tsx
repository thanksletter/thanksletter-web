'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { Letter } from '@/entities/letter';

import { useLetterboxContext } from '../../model/letterbox-context';
import styles from '../letterbox.module.scss';
import { MenuItem } from '../reader/menu-item';

type ReceivedItemMenuProps = { letter: Letter; unread: boolean };

export function ReceivedItemMenu({ letter, unread }: ReceivedItemMenuProps) {
  const { itemMenu } = useLetterboxContext();
  return (
    <div
      className={cx(styles.giftMenuList, styles.inboxItemMenu)}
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
