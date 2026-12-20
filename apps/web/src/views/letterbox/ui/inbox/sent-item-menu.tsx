'use client';

import type { Letter } from '@/entities/letter';

import { useLetterboxContext } from '../../model/letterbox-context';
import { MenuItem } from '../reader/menu-item';
import { ItemMenuList } from './item-menu-list';

type SentItemMenuProps = { letter: Letter };

export function SentItemMenu({ letter }: SentItemMenuProps) {
  const { itemMenu } = useLetterboxContext();
  return (
    <ItemMenuList label={`${letter.to.name} 님에게 보낸 편지`}>
      <MenuItem onClick={() => itemMenu.choose('removeSent', letter)}>휴지통으로 보내기</MenuItem>
    </ItemMenuList>
  );
}
