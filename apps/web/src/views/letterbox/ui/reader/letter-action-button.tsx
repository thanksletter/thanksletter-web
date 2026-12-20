import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { type ReaderAction } from '../../model/reader-view';
import styles from '../letterbox.module.scss';

type LetterActionButtonProps = { action: ReaderAction; name: string; onClick: () => void };

export function LetterActionButton({ action, name, onClick }: LetterActionButtonProps) {
  return (
    <button
      className={cx(ui.btn, ui.primary, styles.inboxActionBtn)}
      type="button"
      onClick={onClick}
    >
      {action === 'reply' ? `${name} 님에게 답장하기` : '이어서 쓰기'}
    </button>
  );
}
