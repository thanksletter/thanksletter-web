'use client';

import { BellIcon, ui } from '@thanksletter/ui';
import Link from 'next/link';
import { useCallback, useRef, useState } from 'react';

import { useNotifications } from '@/features/view-notifications';
import { useDismiss } from '@/shared/lib/use-dismiss';

const BADGE_MAX = 99;

export function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const { items, loading, refetch } = useNotifications();
  useDismiss(open, rootRef, close);

  const count = items.length;
  const toggle = () => {
    if (!open) refetch();
    setOpen((value) => !value);
  };

  return (
    <div className={ui.siteNotify} ref={rootRef}>
      <button
        className={ui.siteNavBell}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={count > 0 ? `알림 ${count}개` : '알림'}
        onClick={toggle}
      >
        <BellIcon className={ui.siteNavBellIcon} />
        {count > 0 && (
          <span className={ui.siteNotifyBadge} aria-hidden="true">
            {count > BADGE_MAX ? `${BADGE_MAX}+` : count}
          </span>
        )}
      </button>
      {open && (
        <div className={ui.siteNotifyMenu} role="menu" aria-label="알림">
          <p className={ui.siteNotifyTitle}>알림</p>
          {items.map((item) => (
            <Link
              key={item.id}
              className={ui.siteNotifyItem}
              href={item.href}
              role="menuitem"
              onClick={close}
            >
              <span className={ui.siteNotifyText}>{item.text}</span>
              {item.sub && <span className={ui.siteNotifySub}>{item.sub}</span>}
            </Link>
          ))}
          {count === 0 && (
            <p className={ui.siteNotifyEmpty}>
              {loading ? '알림을 불러오고 있어요' : '새 알림이 없어요'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
