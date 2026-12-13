'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useLetterboxContext } from '../../model/letterbox-context';
import styles from '../letterbox.module.scss';
import { BoxMenu } from './box-menu';
import { InboxTab } from './inbox-tab';

export function InboxTabbar() {
  const { navigation, lists } = useLetterboxContext();
  const { tab, selectTab } = navigation;
  return (
    <div className={styles.inboxTabbar}>
      <div className={cx(ui.tabs, styles.inboxTabs)} role="tablist">
        <InboxTab
          tab="received"
          selected={tab === 'received'}
          onSelect={() => selectTab('received')}
        >
          받은 편지
          <span className={ui.tabCount}>{lists.remaining ? String(lists.remaining) : ''}</span>
        </InboxTab>
        <InboxTab tab="sent" selected={tab === 'sent'} onSelect={() => selectTab('sent')}>
          보낸 편지
        </InboxTab>
      </div>
      <BoxMenu />
    </div>
  );
}
