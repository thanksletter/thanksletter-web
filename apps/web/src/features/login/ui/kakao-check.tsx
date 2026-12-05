import { CheckIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from './kakao-sheet.module.scss';

type KakaoCheckProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  demo?: boolean;
  label: string;
};

export function KakaoCheck({ checked, onChange, demo, label }: KakaoCheckProps) {
  return (
    <label className={cx(ui.check, styles.kakaoAgree, demo && styles.kakaoDemo)}>
      <input
        className={ui.checkControl}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className={ui.checkBox} aria-hidden="true">
        <CheckIcon />
      </span>
      {label}
    </label>
  );
}
