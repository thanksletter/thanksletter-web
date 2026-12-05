import { useScrollSideways } from '@thanksletter/ui/scroll-sideways';
import { classNames as cx } from '@thanksletter/utils';
import { useRef } from 'react';

import type { PaperBg } from '@/entities/rolling-paper';

import { PAINT_OPTIONS } from '../../model/constants';
import styles from '../rolling.module.scss';
import { PaintOption } from './paint-option';

type PaintPickerProps = {
  value: PaperBg;
  onPick: (background: PaperBg) => void;
  className?: string;
};

export function PaintPicker({ value, onPick, className }: PaintPickerProps) {
  const listRef = useRef<HTMLDivElement>(null);
  useScrollSideways(listRef);
  return (
    <div
      className={cx(styles.paperBgList, className)}
      role="radiogroup"
      aria-label="색"
      ref={listRef}
    >
      {PAINT_OPTIONS.map((option) => (
        <PaintOption
          key={option.paint}
          paint={option.paint}
          label={option.label}
          checked={value.paint === option.paint}
          onClick={() => onPick({ ...value, paint: option.paint })}
        />
      ))}
    </div>
  );
}
