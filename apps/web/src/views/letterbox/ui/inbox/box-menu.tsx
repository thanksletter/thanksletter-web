'use client';

import { MoreIcon, TrashIcon } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import { useLetterboxContext } from '../../model/letterbox-context';
import styles from '../letterbox.module.scss';

export function BoxMenu() {
  const { menus, lists } = useLetterboxContext();
  const { open, toggle, wrapRef, buttonRef } = menus.box;
  return (
    <div className={cx(styles.giftMenu, styles.inboxBoxMenu)} ref={wrapRef}>
      <button
        className={styles.giftMore}
        type="button"
        aria-label="편지함 더보기"
        aria-haspopup="menu"
        aria-expanded={open}
        ref={buttonRef}
        onClick={toggle}
      >
        <MoreIcon />
      </button>
      <div className={styles.giftMenuList} role="menu" hidden={!open}>
        <Link
          className={cx(styles.giftMenuItem, styles.inboxTrash)}
          href={routes.trash}
          role="menuitem"
        >
          <TrashIcon className={styles.inboxTrashIcon} />
          휴지통
          <span className={styles.inboxTrashCount} hidden={lists.trashCount === 0}>
            {lists.trashCount ? `${lists.trashCount}${lists.trashMore ? '+' : ''}` : ''}
          </span>
        </Link>
      </div>
    </div>
  );
}
