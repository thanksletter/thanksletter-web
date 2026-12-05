import { classNames as cx } from '@thanksletter/utils';

import type { PaperPaint, PaperPattern } from '@/entities/rolling-paper';

import styles from '../rolling.module.scss';

type PatternOptionProps = {
  paint: PaperPaint;
  pattern: PaperPattern;
  label: string;
  checked: boolean;
  onClick: () => void;
};

export function PatternOption({ paint, pattern, label, checked, onClick }: PatternOptionProps) {
  return (
    <button
      className={cx(styles.paperBgOption, styles.paperPatternOption)}
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
    >
      <span
        className={cx(styles.paperBg, styles.paperBgFace)}
        data-background={paint}
        data-pattern={pattern}
      />
      <span className={styles.paperBgName}>{label}</span>
    </button>
  );
}
