import { ui } from '@thanksletter/ui';

import styles from '../letterbox.module.scss';
import { InboxTabbar } from './inbox-tabbar';
import { ReceivedList } from './received-list';
import { SentList } from './sent-list';

export function InboxPanel() {
  return (
    <section className={styles.inbox} aria-labelledby="inbox-title">
      <h1 className={ui.visuallyHidden} id="inbox-title">
        편지함
      </h1>
      <InboxTabbar />
      <ReceivedList />
      <SentList />
    </section>
  );
}
