'use client';

import { MoreIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useLetterboxContext } from '../../model/letterbox-context';
import { type LetterMenuState } from '../../model/reader-view';
import styles from '../letterbox.module.scss';
import { MenuItem } from './menu-item';

type LetterMenuProps = { menu: LetterMenuState };

export function LetterMenu({ menu }: LetterMenuProps) {
  const { menus, reader } = useLetterboxContext();
  const { open, toggle, wrapRef, buttonRef } = menus.letter;
  return (
    <div className={cx(styles.giftMenu, styles.inboxLetterMenu)} ref={wrapRef}>
      <button
        className={styles.giftMore}
        type="button"
        aria-label="더보기"
        aria-haspopup="menu"
        aria-expanded={open}
        ref={buttonRef}
        onClick={toggle}
      >
        <MoreIcon />
      </button>
      <div className={styles.giftMenuList} role="menu" hidden={!open}>
        <MenuItem onClick={reader.remove}>삭제</MenuItem>
        <MenuItem onClick={reader.save}>저장</MenuItem>
        <MenuItem hidden={!menu.block} onClick={() => reader.openDialog('block')}>
          차단
        </MenuItem>
        <MenuItem
          className={cx(ui.danger, styles.giftDanger)}
          hidden={!menu.report}
          onClick={() => reader.openDialog('report')}
        >
          신고
        </MenuItem>
      </div>
    </div>
  );
}
