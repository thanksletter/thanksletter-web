import { CheckIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { SaveState as SaveStateValue } from '../../model/types';
import styles from '../write-page.module.scss';

const SAVE_TEXT = {
  idle: '',
  saving: '저장 중',
  saved: '임시 저장됨 · 방금',
  failed: '임시 저장하지 못했어요',
};

type SaveStateProps = { save: SaveStateValue };

export function SaveState({ save }: SaveStateProps) {
  const idle = save === 'idle';

  return (
    <p className={cx(ui.saveState, styles.saveState)} data-idle={idle ? '' : undefined}>
      <span hidden={!idle}>새 편지</span>
      <span className={ui.saveStateDone} hidden={idle}>
        <CheckIcon />
        <span>{SAVE_TEXT[save]}</span>
      </span>
    </p>
  );
}
