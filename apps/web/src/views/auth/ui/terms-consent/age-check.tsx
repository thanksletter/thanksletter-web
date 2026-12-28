import { CheckIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from './terms-consent.module.scss';

type AgeCheckProps = { checked: boolean; onChange: (checked: boolean) => void };

export function AgeCheck({ checked, onChange }: AgeCheckProps) {
  return (
    <label className={cx(ui.check, styles.ageCheck)}>
      <input
        className={ui.checkControl}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className={ui.checkBox} aria-hidden="true">
        <CheckIcon />
      </span>
      만 14세 이상이에요
    </label>
  );
}
