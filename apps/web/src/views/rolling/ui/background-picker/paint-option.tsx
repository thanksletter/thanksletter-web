import { classNames as cx } from '@thanksletter/utils';

import type { PaperPaint } from '@/entities/rolling-paper';

import styles from '../rolling.module.scss';

type PaintOptionProps = { paint: PaperPaint; label: string; checked: boolean; onClick: () => void };

export function PaintOption({ paint, label, checked, onClick }: PaintOptionProps) {
  return (
    <button
      className={styles.paperBgOption}
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
    >
      <span
        className={cx(styles.paperBg, styles.paperPaintFace)}
        data-background={paint}
        data-pattern="plain"
      />
      <span className={styles.paperBgName}>{label}</span>
    </button>
  );
}
