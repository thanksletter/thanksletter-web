'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { type DraftItem } from '../../model/letterbox';
import { useLetterboxContext } from '../../model/letterbox-context';
import styles from '../letterbox.module.scss';
import { MenuItem } from '../reader/menu-item';
import { ItemMenuList } from './item-menu-list';

type DraftItemMenuProps = { draft: DraftItem };

export function DraftItemMenu({ draft }: DraftItemMenuProps) {
  const { itemMenu } = useLetterboxContext();
  const to = draft.recipient.name;
  return (
    <ItemMenuList label={to ? `${to} 님에게 쓰는 편지` : '임시 저장한 편지'}>
      <MenuItem onClick={() => itemMenu.chooseDraft('continue', draft)}>이어 쓰기</MenuItem>
      <MenuItem
        className={cx(ui.danger, styles.giftDanger)}
        onClick={() => itemMenu.chooseDraft('discard', draft)}
      >
        삭제
      </MenuItem>
    </ItemMenuList>
  );
}
