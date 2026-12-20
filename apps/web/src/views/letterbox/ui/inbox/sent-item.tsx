'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode, Ref } from 'react';

import { type LetterPerson } from '@/entities/letter';

import { useLongPress } from '../../model/use-long-press';
import styles from '../letterbox.module.scss';
import { ItemAvatar } from './item-avatar';

export type ItemMenuAnchor = {
  openCode: string | null;
  open: (key: string) => void;
  wrapRef: Ref<HTMLDivElement>;
};

type SentItemProps = {
  code: string;
  person: LetterPerson;
  date: string;
  sub: string;
  label: string;
  tone: string;
  current: boolean;
  onOpen: () => void;
  menuKey: string;
  anchor?: ItemMenuAnchor;
  menu: ReactNode;
};

export function SentItem(props: SentItemProps) {
  const { code, person, date, sub, label, tone, current, onOpen, menuKey, anchor, menu } = props;
  const menuOpen = anchor?.openCode === menuKey;
  const press = useLongPress(() => anchor?.open(menuKey), onOpen);
  return (
    <div className={styles.inboxItemWrap} ref={menuOpen ? anchor?.wrapRef : undefined}>
      <button
        className={styles.inboxItem}
        type="button"
        data-code={code}
        aria-current={current ? 'true' : undefined}
        aria-haspopup={anchor ? 'menu' : undefined}
        aria-expanded={anchor ? menuOpen : undefined}
        {...press}
      >
        <ItemAvatar person={person} />
        <span className={styles.inboxItemBody}>
          <span className={styles.inboxItemName}>{person.name}</span>
          <span className={styles.inboxItemPreview}>{sub}</span>
        </span>
        <span className={styles.inboxItemMeta}>
          <span className={cx(ui.badge, ui.status)} data-tone={tone || undefined}>
            {label}
          </span>
          <span className={styles.inboxItemDate}>{date}</span>
        </span>
      </button>
      {menuOpen && menu}
    </div>
  );
}
