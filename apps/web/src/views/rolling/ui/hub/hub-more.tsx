import { MoreIcon } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

export function HubMore() {
  const { invites } = useRollingContext();
  const { menu, count, bindMore, bindButton } = invites;
  return (
    <div className={styles.paperHubMore} ref={bindMore}>
      <button
        ref={bindButton}
        className={styles.paperHubMoreBtn}
        type="button"
        aria-label="더보기"
        aria-haspopup="menu"
        aria-expanded={menu}
        onClick={invites.toggleMenu}
      >
        <MoreIcon className={styles.paperHubMoreIcon} />
        <span className={styles.paperHubMoreDot} hidden={count === 0} />
      </button>
      <div className={cx(styles.paperSwitchMenu, styles.paperHubMenu)} role="menu" hidden={!menu}>
        <button
          className={styles.paperSwitchItem}
          type="button"
          role="menuitem"
          onClick={invites.create}
        >
          추가
        </button>
        <button
          className={styles.paperSwitchItem}
          type="button"
          role="menuitem"
          onClick={invites.openInvites}
        >
          참여 요청
          <span className={styles.paperHubMenuCount} hidden={count === 0}>
            {count}
          </span>
        </button>
      </div>
    </div>
  );
}
