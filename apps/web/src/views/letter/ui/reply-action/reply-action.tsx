import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../letter-page.module.scss';

type ReplyActionProps = { name: string; onReply: () => void };

export function ReplyAction({ name, onReply }: ReplyActionProps) {
  return (
    <div className={styles.giftAction}>
      <button className={cx(ui.btn, ui.primary, styles.giftReply)} type="button" onClick={onReply}>
        {name} 님에게 답장하기
      </button>
    </div>
  );
}
