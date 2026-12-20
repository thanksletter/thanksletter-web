'use client';

import { BellIcon, ChevronIcon, ui } from '@thanksletter/ui';
import Link from 'next/link';
import { useCallback, useRef, useState } from 'react';

import {
  badgeText,
  notificationDate,
  notificationHref,
  notificationLabel,
} from '@/entities/notification';
import { useNotifications } from '@/features/view-notifications';
import { useDismiss } from '@/shared/lib/use-dismiss';

export function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, close);
  const {
    unreadCount,
    notifications,
    loading,
    failed,
    hasMore,
    loadingMore,
    loadMore,
    markRead,
    markAllRead,
  } = useNotifications(open);

  return (
    <div className={ui.siteNotify} ref={rootRef}>
      <button
        className={ui.siteNavBell}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={unreadCount > 0 ? `알림, 읽지 않은 알림 ${unreadCount}개` : '알림'}
        onClick={() => setOpen((value) => !value)}
      >
        <BellIcon className={ui.siteNavBellIcon} />
        {unreadCount > 0 && (
          <span className={ui.siteNotifyBadge} aria-hidden="true">
            {badgeText(unreadCount)}
          </span>
        )}
      </button>
      {open && (
        <section className={ui.siteNotifyPanel} role="dialog" aria-label="알림">
          <header className={ui.siteNotifyHead}>
            <h2 className={ui.siteNotifyTitle}>알림</h2>
            <button
              className={ui.siteNotifyReadAll}
              type="button"
              disabled={unreadCount === 0}
              onClick={markAllRead}
            >
              모두 읽음
            </button>
          </header>
          <div className={ui.siteNotifyBody}>
            {notifications.length > 0 && (
              <ul className={ui.siteNotifyList}>
                {notifications.map((notification) => (
                  <li className={ui.siteNotifyRow} key={notification.notificationSeq}>
                    <Link
                      className={ui.siteNotifyItem}
                      data-read={notification.read}
                      href={notificationHref(notification.type)}
                      onClick={() => {
                        markRead(notification);
                        close();
                      }}
                    >
                      <span className={ui.siteNotifyLabel}>
                        {notificationLabel(notification.type)}
                        {!notification.read && (
                          <span className={ui.siteNotifyDot} aria-label="읽지 않음" />
                        )}
                      </span>
                      <span className={ui.siteNotifyMessage}>{notification.message}</span>
                      <time className={ui.siteNotifyDate} dateTime={notification.createdAt}>
                        {notificationDate(notification.createdAt)}
                      </time>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {notifications.length === 0 && (
              <p className={ui.siteNotifyEmpty}>
                {loading
                  ? '알림을 불러오고 있어요.'
                  : failed
                    ? '알림을 불러오지 못했어요.'
                    : '아직 받은 알림이 없어요.'}
              </p>
            )}
            {hasMore && (
              <button
                className={ui.siteNotifyMore}
                type="button"
                disabled={loadingMore}
                onClick={loadMore}
              >
                {loadingMore ? '불러오는 중' : '알림 더보기'}
                <ChevronIcon className={ui.siteNotifyMoreIcon} />
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
