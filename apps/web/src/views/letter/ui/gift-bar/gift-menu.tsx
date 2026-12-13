'use client';

import { useDismissableMenu } from '../../model/use-dismissable-menu';
import styles from '../letter-page.module.scss';
import { GiftMenuItem } from './gift-menu-item';
import { MoreButton } from './more-button';

type GiftMenuProps = {
  kept: boolean;
  blocked: boolean;
  reported: boolean;
  onKeep: () => void;
  onBlock: () => void;
  onReport: () => void;
};

export function GiftMenu({ kept, blocked, reported, onKeep, onBlock, onReport }: GiftMenuProps) {
  const { menuRef, triggerRef, open, toggle, close } = useDismissableMenu();
  const select = (handler: () => void) => () => {
    close();
    handler();
  };
  return (
    <div className={styles.giftMenu} ref={menuRef}>
      <MoreButton ref={triggerRef} expanded={open} onClick={toggle} />
      <div className={styles.giftMenuList} role="menu" hidden={!open}>
        <GiftMenuItem hidden={kept} onSelect={select(onKeep)}>
          편지함에 보관
        </GiftMenuItem>
        <GiftMenuItem hidden={blocked} onSelect={select(onBlock)}>
          차단
        </GiftMenuItem>
        <GiftMenuItem hidden={reported} danger onSelect={select(onReport)}>
          신고
        </GiftMenuItem>
      </div>
    </div>
  );
}
