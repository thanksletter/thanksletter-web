import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { FriendAddView } from '@/entities/friend';

import styles from '../letter-page.module.scss';

type FriendRequestButtonProps = { view: FriendAddView; onRequest: () => void };

export function FriendRequestButton({ view, onRequest }: FriendRequestButtonProps) {
  return (
    <button
      className={cx(ui.chipAction, styles.giftFriend)}
      type="button"
      hidden={view.hidden}
      disabled={view.disabled}
      onClick={onRequest}
    >
      {view.label}
    </button>
  );
}
