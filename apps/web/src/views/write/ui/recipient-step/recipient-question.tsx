'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { remainingToday } from '@/entities/friend';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';
import { DirectForm } from './direct-form';
import { RecipientPicker } from './recipient-picker';
import { RecipientSelect } from './recipient-select';

const TITLES = {
  pick: '누구에게 보낼까요?',
  direct: '받는 사람의 ID를 입력해 주세요',
};

export function RecipientQuestion() {
  const { picker, chosen } = useComposerContext();
  const { rootRef, mode, open, setOpen } = picker;

  return (
    <div className={styles.question} data-part="recipient">
      <h1 className={styles.questionTitle} id="recipient-title">
        {TITLES[mode]}
      </h1>
      <p className={cx(ui.remain, styles.remain)}>{`오늘 ${remainingToday}통 더 보낼 수 있어요`}</p>
      <div
        ref={rootRef}
        className={styles.recipient}
        data-mode={mode}
        data-open={open ? '' : undefined}
      >
        <RecipientSelect chosen={chosen} open={open} onToggle={() => setOpen(!open)} />
        <RecipientPicker />
        <DirectForm />
      </div>
    </div>
  );
}
