import { CheckIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from './leave-dialog.module.scss';

type AgreeCheckProps = { checked: boolean; onChange: (checked: boolean) => void };

export function AgreeCheck({ checked, onChange }: AgreeCheckProps) {
  return (
    <label className={cx(ui.check, styles.check)}>
      <input
        className={ui.checkControl}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className={ui.checkBox} aria-hidden="true">
        <CheckIcon />
      </span>
      안내를 모두 확인했어요
    </label>
  );
}
