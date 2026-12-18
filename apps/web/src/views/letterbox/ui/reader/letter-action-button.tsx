import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { type ReaderAction } from '../../model/reader-view';
import styles from '../letterbox.module.scss';

const LABEL: Record<Exclude<ReaderAction, 'reply'>, string> = {
  copy: '링크 복사',
  stop: '링크 공개 중지',
  reopen: '다시 공개하기',
  continue: '이어서 쓰기',
};

function classOf(action: ReaderAction) {
  if (action === 'stop') return cx(ui.btn, ui.ghost, styles.inboxStop, styles.inboxActionBtn);
  if (action === 'reopen') return cx(ui.btn, ui.ghost, styles.inboxActionBtn);
  return cx(ui.btn, ui.primary, styles.inboxActionBtn);
}

type LetterActionButtonProps = { action: ReaderAction; name: string; onClick: () => void };

export function LetterActionButton({ action, name, onClick }: LetterActionButtonProps) {
  return (
    <button className={classOf(action)} type="button" onClick={onClick}>
      {action === 'reply' ? `${name} 님에게 답장하기` : LABEL[action]}
    </button>
  );
}
